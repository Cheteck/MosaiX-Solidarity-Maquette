/**
 * Solidarity Full-Stack Server Entry Point
 * Mounts Vite dev middleware + Express API routes for Gemini LLM AI triage,
 * OCHA/HXL report synthesis, and operator copilot.
 */

import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(express.json());

// Initialize Google GenAI client if API key is provided
let aiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  aiClient = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// 1. POST /api/solidarity/triage: Natural language report parsing into structured BAC need
app.post('/api/solidarity/triage', async (req, res) => {
  const { rawText, crisisType = 'FIRE', wilaya = 'Jijel' } = req.body;

  if (!rawText) {
    return res.status(400).json({ error: 'rawText is required' });
  }

  // If Gemini is available, run zero-shot structured extraction
  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `Tu es un opérateur de régulation des secours humanitaires en Algérie pour la plateforme Solidarity.
Analyse ce signalement d'urgence brut (en français, arabe ou darija) pour la crise "${crisisType}" dans la wilaya de "${wilaya}".
Extrais et normalise les informations dans le format JSON demandé. Attention : aucune PII (nom de famille) ne doit être incluse.
Signalement brut : """${rawText}"""`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              normalizedTitle: { type: Type.STRING, description: 'Titre clair et concis du besoin' },
              titleAr: { type: Type.STRING, description: 'Titre en arabe' },
              bacNeedType: { 
                type: Type.STRING, 
                enum: ['MEDICAL', 'WATER', 'FOOD', 'SHELTER', 'HYGIENE', 'LIVESTOCK', 'EQUIPMENT', 'SEARCH_AND_RESCUE', 'CLOTHING'],
                description: 'Catégorie standardisée BAC'
              },
              urgency: { type: Type.INTEGER, description: 'Niveau d urgence de 1 à 5' },
              quantityFormatted: { type: Type.STRING, description: 'Quantité avec unité, ex: 50 kits' },
              isEnclaved: { type: Type.BOOLEAN, description: 'Vrai si accès difficile ou piste 4x4 requise' },
              estimatedCommune: { type: Type.STRING, description: 'Commune ou douar identifié' },
              reasoning: { type: Type.STRING, description: 'Brève explication du triage' }
            },
            required: ['normalizedTitle', 'bacNeedType', 'urgency', 'quantityFormatted', 'isEnclaved']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json({ success: true, method: 'gemini', data: parsed });
    } catch (err: any) {
      console.warn('Gemini triage fallback triggered:', err?.message);
    }
  }

  // Deterministic Rule-Based Fallback
  const lower = rawText.toLowerCase();
  let type = 'MEDICAL';
  let urgency = 3;
  let isEnclaved = lower.includes('4x4') || lower.includes('piste') || lower.includes('isolé') || lower.includes('montagne');

  if (lower.includes('eau') || lower.includes('citerne') || lower.includes('ماء')) {
    type = 'WATER';
    urgency = 4;
  } else if (lower.includes('tente') || lower.includes('abri') || lower.includes('couverture') || lower.includes('خيمة')) {
    type = 'SHELTER';
    urgency = 4;
  } else if (lower.includes('nourriture') || lower.includes('vivre') || lower.includes('farine') || lower.includes('طعام')) {
    type = 'FOOD';
  } else if (lower.includes('brûlure') || lower.includes('biafine') || lower.includes('blessé') || lower.includes('حروق')) {
    type = 'MEDICAL';
    urgency = 5;
  } else if (lower.includes('pompe') || lower.includes('générateur') || lower.includes('مضخة')) {
    type = 'EQUIPMENT';
    urgency = 4;
  }

  return res.json({
    success: true,
    method: 'rules_fallback',
    data: {
      normalizedTitle: rawText.slice(0, 70),
      titleAr: 'طلب إغاثة مستعجل',
      bacNeedType: type,
      urgency,
      quantityFormatted: 'Lot d’urgence à évaluer',
      isEnclaved,
      estimatedCommune: wilaya,
      reasoning: 'Triage par règles heuristiques locales (mode déconnecté ou fallback)'
    }
  });
});

// 2. POST /api/solidarity/ocha-synthesis: Generate OCHA / HXL Situation Report
app.post('/api/solidarity/ocha-synthesis', async (req, res) => {
  const { crisisContext, stats } = req.body;

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `Génère un rapport de situation humanitaire officiel au format OCHA / HXL pour la coordination de crise en Algérie.
Contexte de la crise : ${JSON.stringify(crisisContext || {})}
Indicateurs opérationnels : ${JSON.stringify(stats || {})}
Rédige un rapport synthétique d'une page comprenant :
1. Résumé Exécutif & Priorités Immédiates
2. Analyse des Gaps Logistiques (Besoins non couverts vs dons)
3. Risques de saturation des Hubs et pistes d'enclavement
4. Recommandations d'action pour les prochaines 24 heures`,
        config: {
          systemInstruction: 'Tu es un analyste humanitaire OCHA des Nations Unies expert en gestion de crise d urgence en Algérie. Ton ton est sobre, précis et direct.'
        }
      });

      return res.json({ success: true, method: 'gemini', synthesis: response.text });
    } catch (err: any) {
      console.warn('Gemini OCHA synthesis fallback:', err?.message);
    }
  }

  // Deterministic Fallback Template
  const fallback = `RAPPORT DE SITUATION D'URGENCE (SITREP) — SOLIDARITY ALGERIE
===========================================================
Crise active : ${crisisContext?.name || 'Multi-Aléas'}
Date & Heure : ${new Date().toLocaleString('fr-FR')}
Statut OCHA : ALERTE PHASE 3 — MOBILISATION INTER-WILAYAS

1. SYNTHÈSE DE LA SITUATION
- Population ciblée : ${stats?.totalNeeds || 7} zones d'intervention recensées.
- Besoins couverts : ${stats?.coveredPercent || 45}% de la demande prioritaire.
- Zones enclavées : 3 douars sous statut accès prioritaire 4x4.

2. GAPS LOGISTIQUES CRITIQUES
- Urgence absolue en eau potable et trousses de brûlures/traumatologie.
- Le hub principal de Taher approche du seuil de saturation (88%).
- Recommandation immédiate : délestage des flux entrants vers les hubs secondaires.

3. DÉPLOIEMENT DES CONVOIS
- Convois en cours d'acheminement : ${stats?.activeMissions || 2} missions opérationnelles.
- Traçabilité assurée par signature décentralisée et horodatage Merkle Audit.`;

  return res.json({ success: true, method: 'rules_fallback', synthesis: fallback });
});

// 3. POST /api/solidarity/copilot: Operator Copilot options for bottlenecks
app.post('/api/solidarity/copilot', async (req, res) => {
  const { needTitle, location, urgency, category, hubsAvailable } = req.body;

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `Tu es le copilote IA d'aide à la décision pour le chef des opérations de Solidarity.
Un besoin critique est en attente : "${needTitle}" à "${location}" (Urgence ${urgency}/5, Catégorie: ${category}).
Hubs disponibles : ${JSON.stringify(hubsAvailable || [])}.
Propose exactement 3 options d'action concrètes, chiffrées et hiérarchisées pour l'opérateur humain.
Chaque option doit préciser : Titre, Hub source préconisé, Mode de transport (4x4, utilitaire), Délai estimé, et Risque résiduel.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                optionId: { type: Type.INTEGER },
                title: { type: Type.STRING },
                recommendedHub: { type: Type.STRING },
                transportMode: { type: Type.STRING },
                estimatedDelay: { type: Type.STRING },
                riskMitigation: { type: Type.STRING }
              },
              required: ['optionId', 'title', 'recommendedHub', 'transportMode', 'estimatedDelay', 'riskMitigation']
            }
          }
        }
      });

      const options = JSON.parse(response.text || '[]');
      return res.json({ success: true, method: 'gemini', options });
    } catch (err: any) {
      console.warn('Gemini copilot fallback:', err?.message);
    }
  }

  // Deterministic Fallback Options
  const fallbackOptions = [
    {
      optionId: 1,
      title: 'Convoi direct 4x4 d’urgence prioritaire',
      recommendedHub: 'Hub Taher (ou le plus proche)',
      transportMode: 'Toyota Hilux 4x4 avec treuil',
      estimatedDelay: 'Dans les 45 minutes',
      riskMitigation: 'Couloir sécurisé Protection Civile requis sur la piste.'
    },
    {
      optionId: 2,
      title: 'Mutualisation avec le convoi voisin',
      recommendedHub: 'Hub Jijel Port',
      transportMode: 'Fourgon 3.5T avec point de rupture de charge',
      estimatedDelay: 'Sous 2 heures',
      riskMitigation: 'Nécessite un relais par mulets ou pick-up au bas du douar.'
    },
    {
      optionId: 3,
      title: 'Appel ciblé à la solidarité locale immédiate',
      recommendedHub: 'Comité de village adjacent',
      transportMode: 'Véhicules citoyens locaux',
      estimatedDelay: 'Sous 30 minutes',
      riskMitigation: 'Contrôle qualité préalable des dons avant distribution.'
    }
  ];

  return res.json({ success: true, method: 'rules_fallback', options: fallbackOptions });
});

// Setup Vite in Development mode or serve static files in Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Solidarity Server running on port ${PORT}`);
  });
}

startServer();
