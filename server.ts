import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('La clave GEMINI_API_KEY no está configurada en las variables de entorno del servidor.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface RuleInput {
  antecedent: string[];
  consequent: string[];
  support: number;
  confidence: number;
  lift: number;
  conviction: number;
  leverage: number;
  commercialImpact: number;
}

interface ConsultPayload {
  sector: string;
  expertRole: string;
  datasetStats: {
    totalTransactions: number;
    uniqueProducts: number;
    totalRevenue: number;
    avgBasketSize: number;
    topCategories: Array<{ name: string; count: number; revenue: number }>;
  };
  topRules: RuleInput[];
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return {
      status: 503,
      message: 'El servicio de IA requiere configurar GEMINI_API_KEY en Settings > Secrets.',
    };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Clave de API inválida o sin permisos. Verifica tu clave en el panel Settings > Secrets.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Se alcanzó el límite de solicitudes del modelo. Intenta nuevamente en unos segundos.',
    };
  }
  return {
    status: 500,
    message: `Error al consultar el motor de IA: ${raw}`,
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'smart-basket-ai' });
  });

  app.post('/api/ai/consult', async (req: Request, res: Response) => {
    try {
      const payload = req.body as ConsultPayload;
      if (!payload || !Array.isArray(payload.topRules) || payload.topRules.length === 0) {
        res.status(400).json({ error: 'Se requieren reglas de asociación calculadas para generar el análisis.' });
        return;
      }

      const ai = createGeminiClient();
      const rulesDigest = payload.topRules.slice(0, 15).map((r, i) => (
        `${i + 1}. Si compra [${r.antecedent.join(' + ')}] -> compra [${r.consequent.join(' + ')}] | Soporte: ${(r.support * 100).toFixed(2)}% | Confianza: ${(r.confidence * 100).toFixed(1)}% | Lift: ${r.lift.toFixed(2)}x | Impacto est.: $${r.commercialImpact.toFixed(0)}`
      )).join('\n');

      const categoriesDigest = payload.datasetStats.topCategories
        .slice(0, 6)
        .map((c) => `${c.name} (${c.count} uds, $${c.revenue.toFixed(0)})`)
        .join(', ');

      const prompt = `Eres un consultor senior multidisciplinario en analítica de canasta de mercado (Market Basket Analysis).
Actúa principalmente desde la perspectiva de: ${payload.expertRole}.
Sector analizado: ${payload.sector}.

Resumen del dataset:
- Transacciones totales: ${payload.datasetStats.totalTransactions}
- Productos únicos: ${payload.datasetStats.uniqueProducts}
- Ingresos totales: $${payload.datasetStats.totalRevenue.toFixed(2)}
- Tamaño promedio de canasta: ${payload.datasetStats.avgBasketSize.toFixed(2)} productos
- Categorías líderes: ${categoriesDigest}

Top Reglas de Asociación detectadas:
${rulesDigest}

Genera un diagnóstico comercial ejecutivo y recomendaciones accionables concretas en español, basadas EXCLUSIVAMENTE en los productos y métricas reales anteriores. Evita generalidades vacías; cita productos, porcentajes de confianza y valores de lift específicos.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'Eres un director de analítica comercial y estrategia retail de nivel empresarial. Responde siempre en español claro, ejecutivo y orientado a ROI.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveDiagnosis: {
                type: Type.STRING,
                description: 'Diagnóstico ejecutivo de 3 a 4 oraciones sintetizando los patrones más rentables del dataset.',
              },
              salesRecommendations: {
                type: Type.ARRAY,
                description: 'Exactamente 4 recomendaciones de ventas (qué vender en conjunto, qué promocionar, qué ofrecer como paquete).',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    action: { type: Type.STRING },
                    productsInvolved: { type: Type.ARRAY, items: { type: Type.STRING } },
                    expectedUplift: { type: Type.STRING },
                  },
                  required: ['title', 'action', 'productsInvolved', 'expectedUplift'],
                },
              },
              merchandisingRecommendations: {
                type: Type.ARRAY,
                description: 'Exactamente 4 recomendaciones de ubicación de productos en tienda o e-commerce (productos cercanos y destacados).',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    placementStrategy: { type: Type.STRING },
                    productsInvolved: { type: Type.ARRAY, items: { type: Type.STRING } },
                    rationale: { type: Type.STRING },
                  },
                  required: ['title', 'placementStrategy', 'productsInvolved', 'rationale'],
                },
              },
              inventoryRecommendations: {
                type: Type.ARRAY,
                description: 'Exactamente 4 recomendaciones de inventarios (productos con alta asociación y reposición estratégica conjunta).',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    stockPolicy: { type: Type.STRING },
                    productsInvolved: { type: Type.ARRAY, items: { type: Type.STRING } },
                    riskMitigation: { type: Type.STRING },
                  },
                  required: ['title', 'stockPolicy', 'productsInvolved', 'riskMitigation'],
                },
              },
              innovationRecommendations: {
                type: Type.ARRAY,
                description: 'Exactamente 4 recomendaciones de innovación comercial (nuevos kits, nuevos productos o nuevos servicios).',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    conceptDescription: { type: Type.STRING },
                    targetSegment: { type: Type.STRING },
                    estimatedImpact: { type: Type.STRING },
                  },
                  required: ['title', 'conceptDescription', 'targetSegment', 'estimatedImpact'],
                },
              },
            },
            required: [
              'executiveDiagnosis',
              'salesRecommendations',
              'merchandisingRecommendations',
              'inventoryRecommendations',
              'innovationRecommendations',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      const { status, message } = extractGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/decisions', async (req: Request, res: Response) => {
    try {
      const payload = req.body as Omit<ConsultPayload, 'expertRole'>;
      if (!payload || !Array.isArray(payload.topRules) || payload.topRules.length === 0) {
        res.status(400).json({ error: 'Se requieren reglas de asociación para generar el reporte directivo.' });
        return;
      }

      const ai = createGeminiClient();
      const rulesDigest = payload.topRules.slice(0, 18).map((r, i) => (
        `${i + 1}. [${r.antecedent.join(' + ')}] => [${r.consequent.join(' + ')}] | Soporte: ${(r.support * 100).toFixed(2)}% | Confianza: ${(r.confidence * 100).toFixed(1)}% | Lift: ${r.lift.toFixed(2)}x`
      )).join('\n');

      const prompt = `Genera un paquete completo de Toma de Decisiones Directivas para el sector "${payload.sector}" con base en ${payload.datasetStats.totalTransactions} transacciones y estas reglas de asociación reales:
${rulesDigest}

Debes entregar:
1. Un resumen de conclusiones automáticas para directivos (3 conclusiones en lenguaje natural citando probabilidades exactas como el ejemplo: "Los clientes que compran X tienen una probabilidad de Y% de adquirir Z...").
2. Exactamente 10 recomendaciones estratégicas (impacto en rentabilidad, estrategia de portafolio, arquitectura de precios, fidelización).
3. Exactamente 10 acciones tácticas inmediatas (campañas de corto plazo, exhibición, promociones cruzadas, bundles semanales).
4. Exactamente 10 alertas de negocio (riesgos de quiebre de stock en productos ancla, dependencias críticas, anomalías o concentraciones).

Cada punto debe incluir título corto, descripción clara citando productos reales del análisis, área responsable y prioridad (Alta, Media o Crítica).`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'Eres un comité asesor ejecutivo de analítica comercial. Entrega exactamente 10 recomendaciones estratégicas, 10 acciones tácticas y 10 alertas de negocio en español.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headlineConclusions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 conclusiones ejecutivas directas citando porcentajes de confianza y recomendaciones concretas.',
              },
              strategicRecommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                    ownerArea: { type: Type.STRING },
                    priority: { type: Type.STRING },
                  },
                  required: ['title', 'detail', 'ownerArea', 'priority'],
                },
              },
              tacticalActions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                    ownerArea: { type: Type.STRING },
                    priority: { type: Type.STRING },
                  },
                  required: ['title', 'detail', 'ownerArea', 'priority'],
                },
              },
              businessAlerts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                    ownerArea: { type: Type.STRING },
                    priority: { type: Type.STRING },
                  },
                  required: ['title', 'detail', 'ownerArea', 'priority'],
                },
              },
            },
            required: [
              'headlineConclusions',
              'strategicRecommendations',
              'tacticalActions',
              'businessAlerts',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error) {
      const { status, message } = extractGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { question, sector, expertRole, topRules, totalTransactions } = req.body as {
        question: string;
        sector: string;
        expertRole: string;
        topRules: RuleInput[];
        totalTransactions: number;
      };

      if (!question || typeof question !== 'string') {
        res.status(400).json({ error: 'Escribe una consulta para el Consultor Experto IA.' });
        return;
      }

      const ai = createGeminiClient();
      const rulesContext = (topRules || []).slice(0, 10).map((r, idx) => (
        `${idx + 1}. ${r.antecedent.join(' + ')} -> ${r.consequent.join(' + ')} (Soporte ${(r.support * 100).toFixed(2)}%, Confianza ${(r.confidence * 100).toFixed(1)}%, Lift ${r.lift.toFixed(2)}x)`
      )).join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Sector: ${sector}\nRol experto: ${expertRole}\nTransacciones: ${totalTransactions}\nReglas principales:\n${rulesContext}\n\nPregunta del directivo: ${question}`,
        config: {
          systemInstruction: 'Responde como consultor experto en Market Basket Analysis en español conciso, directo y accionable (máximo 180 palabras). Cita métricas reales de las reglas proporcionadas cuando apliquen.',
        },
      });

      res.json({ answer: response.text ?? 'No se pudo generar una respuesta en este momento.' });
    } catch (error) {
      const { status, message } = extractGeminiError(error);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Basket AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
