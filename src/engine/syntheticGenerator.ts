import type { SectorId, TransactionRecord } from '../types/basket';

interface CatalogItem {
  name: string;
  category: string;
  price: number;
}

interface SectorBlueprint {
  catalog: CatalogItem[];
  bundles: Array<{
    items: string[];
    weight: number;
    anchorFollowProb: number;
  }>;
}

const SECTOR_BLUEPRINTS: Record<Exclude<SectorId, 'Sector personalizado'>, SectorBlueprint> = {
  Supermercado: {
    catalog: [
      { name: 'Café Molido Premium', category: 'Desayuno', price: 8.9 },
      { name: 'Galletas Artesanales', category: 'Panadería', price: 3.8 },
      { name: 'Leche Descremada', category: 'Lácteos', price: 2.2 },
      { name: 'Pan Integral', category: 'Panadería', price: 2.9 },
      { name: 'Mantequilla Fresca', category: 'Lácteos', price: 3.4 },
      { name: 'Queso Madurado', category: 'Lácteos', price: 6.5 },
      { name: 'Vino Tinto Reserva', category: 'Bebidas', price: 16.5 },
      { name: 'Pasta Artesanal', category: 'Despensa', price: 2.7 },
      { name: 'Salsa Pomodoro', category: 'Despensa', price: 3.2 },
      { name: 'Aceite de Oliva Extra', category: 'Despensa', price: 11.4 },
      { name: 'Jamón Serrano', category: 'Charcutería', price: 7.8 },
      { name: 'Huevos Orgánicos', category: 'Frescos', price: 4.1 },
      { name: 'Aguacate Hass', category: 'Frutas y Verduras', price: 3.5 },
      { name: 'Tomate Cherry', category: 'Frutas y Verduras', price: 2.6 },
      { name: 'Yogurt Griego', category: 'Lácteos', price: 4.3 },
      { name: 'Granola Crujiente', category: 'Desayuno', price: 4.9 },
      { name: 'Cerveza Artesanal', category: 'Bebidas', price: 9.5 },
      { name: 'Papas Gourmet', category: 'Snacks', price: 3.1 },
    ],
    bundles: [
      { items: ['Café Molido Premium', 'Galletas Artesanales', 'Leche Descremada'], weight: 22, anchorFollowProb: 0.78 },
      { items: ['Pan Integral', 'Mantequilla Fresca', 'Huevos Orgánicos'], weight: 19, anchorFollowProb: 0.74 },
      { items: ['Pasta Artesanal', 'Salsa Pomodoro', 'Aceite de Oliva Extra'], weight: 18, anchorFollowProb: 0.81 },
      { items: ['Vino Tinto Reserva', 'Queso Madurado', 'Jamón Serrano'], weight: 14, anchorFollowProb: 0.72 },
      { items: ['Yogurt Griego', 'Granola Crujiente', 'Aguacate Hass'], weight: 15, anchorFollowProb: 0.69 },
      { items: ['Cerveza Artesanal', 'Papas Gourmet', 'Queso Madurado'], weight: 12, anchorFollowProb: 0.71 },
    ],
  },
  Retail: {
    catalog: [
      { name: 'Vela Aromática Vainilla', category: 'Hogar', price: 14.0 },
      { name: 'Difusor de Bambú', category: 'Hogar', price: 18.5 },
      { name: 'Juego de Toallas Algodón', category: 'Baño', price: 32.0 },
      { name: 'Organizador Minimalista', category: 'Orden', price: 16.0 },
      { name: 'Taza Cerámica Mate', category: 'Cocina', price: 9.5 },
      { name: 'Termo Acero Inoxidable', category: 'Cocina', price: 24.0 },
      { name: 'Manta Tejida Nordik', category: 'Decoración', price: 39.0 },
      { name: 'Cojín Lino Natural', category: 'Decoración', price: 21.0 },
      { name: 'Lámpara LED Escritorio', category: 'Iluminación', price: 45.0 },
      { name: 'Libreta Tapa Dura', category: 'Papelería', price: 11.0 },
      { name: 'Set Bolígrafos Gel', category: 'Papelería', price: 7.5 },
      { name: 'Marco Fotos Roble', category: 'Decoración', price: 15.0 },
      { name: 'Jabón Líquido Botánico', category: 'Baño', price: 12.0 },
      { name: 'Bandeja Madera Bambú', category: 'Cocina', price: 19.0 },
    ],
    bundles: [
      { items: ['Vela Aromática Vainilla', 'Difusor de Bambú', 'Manta Tejida Nordik'], weight: 22, anchorFollowProb: 0.76 },
      { items: ['Juego de Toallas Algodón', 'Jabón Líquido Botánico', 'Organizador Minimalista'], weight: 18, anchorFollowProb: 0.71 },
      { items: ['Taza Cerámica Mate', 'Termo Acero Inoxidable', 'Bandeja Madera Bambú'], weight: 20, anchorFollowProb: 0.68 },
      { items: ['Lámpara LED Escritorio', 'Libreta Tapa Dura', 'Set Bolígrafos Gel'], weight: 20, anchorFollowProb: 0.79 },
      { items: ['Cojín Lino Natural', 'Manta Tejida Nordik', 'Marco Fotos Roble'], weight: 20, anchorFollowProb: 0.73 },
    ],
  },
  Farmacia: {
    catalog: [
      { name: 'Vitamina C 1000mg', category: 'Suplementos', price: 14.5 },
      { name: 'Zinc Quelado', category: 'Suplementos', price: 11.0 },
      { name: 'Protector Solar FPS 50', category: 'Dermocosmética', price: 24.0 },
      { name: 'Agua Micelar Suave', category: 'Dermocosmética', price: 15.5 },
      { name: 'Sérum Ácido Hialurónico', category: 'Dermocosmética', price: 29.0 },
      { name: 'Termómetro Digital', category: 'Cuidado Médico', price: 19.0 },
      { name: 'Analgésico Fast 500mg', category: 'OTC', price: 6.5 },
      { name: 'Suero Oral Electrolitos', category: 'OTC', price: 4.8 },
      { name: 'Crema Hidratante Ceramidas', category: 'Dermocosmética', price: 21.0 },
      { name: 'Probióticos Diarios', category: 'Suplementos', price: 26.0 },
      { name: 'Gel Antibacterial 250ml', category: 'Higiene', price: 4.2 },
      { name: 'Alcohol Antiséptico', category: 'Botiquín', price: 3.5 },
      { name: 'Vendas Elásticas', category: 'Botiquín', price: 5.0 },
      { name: 'Bálsamo Labial Reparador', category: 'Cuidado Personal', price: 6.0 },
    ],
    bundles: [
      { items: ['Vitamina C 1000mg', 'Zinc Quelado', 'Probióticos Diarios'], weight: 24, anchorFollowProb: 0.77 },
      { items: ['Protector Solar FPS 50', 'Sérum Ácido Hialurónico', 'Agua Micelar Suave'], weight: 22, anchorFollowProb: 0.75 },
      { items: ['Analgésico Fast 500mg', 'Termómetro Digital', 'Suero Oral Electrolitos'], weight: 19, anchorFollowProb: 0.72 },
      { items: ['Crema Hidratante Ceramidas', 'Bálsamo Labial Reparador', 'Agua Micelar Suave'], weight: 18, anchorFollowProb: 0.68 },
      { items: ['Alcohol Antiséptico', 'Vendas Elásticas', 'Gel Antibacterial 250ml'], weight: 17, anchorFollowProb: 0.8 },
    ],
  },
  Tecnología: {
    catalog: [
      { name: 'Laptop Ultrabook 14"', category: 'Computadores', price: 980.0 },
      { name: 'Mouse Ergonómico Wireless', category: 'Periféricos', price: 42.0 },
      { name: 'Hub USB-C 7 en 1', category: 'Accesorios', price: 38.0 },
      { name: 'Funda Neopreno 14"', category: 'Accesorios', price: 24.0 },
      { name: 'Monitor IPS 27" QHD', category: 'Monitores', price: 310.0 },
      { name: 'Teclado Mecánico Compacto', category: 'Periféricos', price: 89.0 },
      { name: 'Cable HDMI 2.1 Ultra', category: 'Cables', price: 18.0 },
      { name: 'Smartphone Pro 256GB', category: 'Móviles', price: 850.0 },
      { name: 'Cargador GaN 65W', category: 'Energía', price: 35.0 },
      { name: 'Vidrio Templado Pro', category: 'Protección', price: 14.0 },
      { name: 'Audífonos ANC Bluetooth', category: 'Audio', price: 145.0 },
      { name: 'SSD Externo NVMe 1TB', category: 'Almacenamiento', price: 105.0 },
      { name: 'Base Refrigerante Aluminio', category: 'Accesorios', price: 32.0 },
    ],
    bundles: [
      { items: ['Laptop Ultrabook 14"', 'Mouse Ergonómico Wireless', 'Hub USB-C 7 en 1'], weight: 23, anchorFollowProb: 0.79 },
      { items: ['Laptop Ultrabook 14"', 'Funda Neopreno 14"', 'SSD Externo NVMe 1TB'], weight: 17, anchorFollowProb: 0.71 },
      { items: ['Monitor IPS 27" QHD', 'Cable HDMI 2.1 Ultra', 'Teclado Mecánico Compacto'], weight: 20, anchorFollowProb: 0.74 },
      { items: ['Smartphone Pro 256GB', 'Cargador GaN 65W', 'Vidrio Templado Pro'], weight: 24, anchorFollowProb: 0.82 },
      { items: ['Audífonos ANC Bluetooth', 'Cargador GaN 65W', 'Base Refrigerante Aluminio'], weight: 16, anchorFollowProb: 0.65 },
    ],
  },
  Ferretería: {
    catalog: [
      { name: 'Taladro Percutor 20V', category: 'Herramientas Eléctricas', price: 125.0 },
      { name: 'Set Brocas Tungsteno', category: 'Accesorios', price: 22.0 },
      { name: 'Gafas de Seguridad Poly', category: 'Seguridad', price: 9.5 },
      { name: 'Pintura Látex Mate 4L', category: 'Pinturas', price: 38.0 },
      { name: 'Rodillo Antigota Pro', category: 'Pinturas', price: 11.0 },
      { name: 'Cinta Enmascarar Azul', category: 'Adhesivos', price: 5.5 },
      { name: 'Bandeja para Pintura', category: 'Pinturas', price: 7.0 },
      { name: 'Llave Inglesa Ajustable', category: 'Herramientas Manuales', price: 19.0 },
      { name: 'Cinta Teflón Selladora', category: 'Plomería', price: 2.8 },
      { name: 'Silicona Neutra Transparente', category: 'Adhesivos', price: 8.5 },
      { name: 'Guantes Anticorte Nitrilo', category: 'Seguridad', price: 12.0 },
      { name: 'Metro Láser 40m', category: 'Medición', price: 49.0 },
      { name: 'Tornillos Madera Caja x100', category: 'Fijaciones', price: 6.8 },
    ],
    bundles: [
      { items: ['Taladro Percutor 20V', 'Set Brocas Tungsteno', 'Gafas de Seguridad Poly'], weight: 24, anchorFollowProb: 0.81 },
      { items: ['Pintura Látex Mate 4L', 'Rodillo Antigota Pro', 'Cinta Enmascarar Azul', 'Bandeja para Pintura'], weight: 26, anchorFollowProb: 0.84 },
      { items: ['Llave Inglesa Ajustable', 'Cinta Teflón Selladora', 'Silicona Neutra Transparente'], weight: 18, anchorFollowProb: 0.72 },
      { items: ['Taladro Percutor 20V', 'Tornillos Madera Caja x100', 'Guantes Anticorte Nitrilo'], weight: 16, anchorFollowProb: 0.69 },
      { items: ['Metro Láser 40m', 'Guantes Anticorte Nitrilo', 'Gafas de Seguridad Poly'], weight: 16, anchorFollowProb: 0.66 },
    ],
  },
  Moda: {
    catalog: [
      { name: 'Jean Slim Indigo', category: 'Denim', price: 58.0 },
      { name: 'Camiseta Algodón Pima', category: 'Básicos', price: 24.0 },
      { name: 'Cinturón Cuero Genuino', category: 'Accesorios', price: 32.0 },
      { name: 'Sneakers Urbanos Blancos', category: 'Calzado', price: 89.0 },
      { name: 'Medias Invisibles Pack x3', category: 'Básicos', price: 14.0 },
      { name: 'Blazer Lino Estructurado', category: 'Sastrería', price: 115.0 },
      { name: 'Camisa Oxford Blanca', category: 'Camisería', price: 49.0 },
      { name: 'Chaqueta Impermeable', category: 'Abrigos', price: 95.0 },
      { name: 'Gorra Gabardina Minimal', category: 'Accesorios', price: 22.0 },
      { name: 'Bolso Tote Lona', category: 'Marroquinería', price: 45.0 },
      { name: 'Vestido Midi Satinado', category: 'Vestidos', price: 78.0 },
      { name: 'Sandalias Cuero Minimal', category: 'Calzado', price: 64.0 },
    ],
    bundles: [
      { items: ['Jean Slim Indigo', 'Camiseta Algodón Pima', 'Cinturón Cuero Genuino'], weight: 24, anchorFollowProb: 0.75 },
      { items: ['Sneakers Urbanos Blancos', 'Medias Invisibles Pack x3', 'Gorra Gabardina Minimal'], weight: 22, anchorFollowProb: 0.78 },
      { items: ['Blazer Lino Estructurado', 'Camisa Oxford Blanca', 'Cinturón Cuero Genuino'], weight: 19, anchorFollowProb: 0.73 },
      { items: ['Vestido Midi Satinado', 'Sandalias Cuero Minimal', 'Bolso Tote Lona'], weight: 20, anchorFollowProb: 0.76 },
      { items: ['Chaqueta Impermeable', 'Jean Slim Indigo', 'Sneakers Urbanos Blancos'], weight: 15, anchorFollowProb: 0.66 },
    ],
  },
  'E-commerce': {
    catalog: [
      { name: 'Cámara Web 4K Streaming', category: 'Creator Gear', price: 110.0 },
      { name: 'Aro de Luz LED Pro', category: 'Iluminación', price: 45.0 },
      { name: 'Micrófono Condensador USB', category: 'Audio', price: 79.0 },
      { name: 'Brazo Articulado Mesa', category: 'Accesorios', price: 34.0 },
      { name: 'Silla Ergonómica Mesh', category: 'Mobiliario', price: 240.0 },
      { name: 'Tapete Escritorio Cuero', category: 'Escritorio', price: 28.0 },
      { name: 'Soporte Elevador Laptop', category: 'Escritorio', price: 36.0 },
      { name: 'Filtro Privacidad 15"', category: 'Accesorios', price: 29.0 },
      { name: 'Power Bank 20000mAh', category: 'Energía', price: 44.0 },
      { name: 'Cable USB-C Trenzado 2m', category: 'Cables', price: 15.0 },
      { name: 'Organizador Cables Magnético', category: 'Escritorio', price: 14.0 },
      { name: 'Limpiador Pantallas Kit', category: 'Mantenimiento', price: 12.0 },
    ],
    bundles: [
      { items: ['Cámara Web 4K Streaming', 'Aro de Luz LED Pro', 'Micrófono Condensador USB'], weight: 24, anchorFollowProb: 0.77 },
      { items: ['Micrófono Condensador USB', 'Brazo Articulado Mesa', 'Organizador Cables Magnético'], weight: 18, anchorFollowProb: 0.73 },
      { items: ['Silla Ergonómica Mesh', 'Soporte Elevador Laptop', 'Tapete Escritorio Cuero'], weight: 22, anchorFollowProb: 0.71 },
      { items: ['Power Bank 20000mAh', 'Cable USB-C Trenzado 2m', 'Limpiador Pantallas Kit'], weight: 20, anchorFollowProb: 0.8 },
      { items: ['Soporte Elevador Laptop', 'Filtro Privacidad 15"', 'Tapete Escritorio Cuero'], weight: 16, anchorFollowProb: 0.67 },
    ],
  },
  Restaurantes: {
    catalog: [
      { name: 'Hamburguesa Angus Doble', category: 'Platos Fuertes', price: 13.5 },
      { name: 'Papas Trufadas Parmesano', category: 'Acompañamientos', price: 5.5 },
      { name: 'Limonada Hierbabuena', category: 'Bebidas', price: 3.8 },
      { name: 'Pizza Margherita Leña', category: 'Pizzas', price: 14.0 },
      { name: 'Copa Vino Chianti', category: 'Bebidas', price: 7.5 },
      { name: 'Tiramisú Clásico', category: 'Postres', price: 6.2 },
      { name: 'Bowl Salmón Teriyaki', category: 'Saludable', price: 15.5 },
      { name: 'Té Verde Matcha Frío', category: 'Bebidas', price: 4.5 },
      { name: 'Alitas BBQ Ahumadas', category: 'Entradas', price: 9.8 },
      { name: 'Cerveza Artesanal IPA', category: 'Bebidas', price: 5.9 },
      { name: 'Café Espresso Doble', category: 'Cafetería', price: 3.2 },
      { name: 'Cheesecake Frutos Rojos', category: 'Postres', price: 6.5 },
    ],
    bundles: [
      { items: ['Hamburguesa Angus Doble', 'Papas Trufadas Parmesano', 'Limonada Hierbabuena'], weight: 28, anchorFollowProb: 0.83 },
      { items: ['Pizza Margherita Leña', 'Copa Vino Chianti', 'Tiramisú Clásico'], weight: 22, anchorFollowProb: 0.76 },
      { items: ['Alitas BBQ Ahumadas', 'Cerveza Artesanal IPA', 'Papas Trufadas Parmesano'], weight: 19, anchorFollowProb: 0.74 },
      { items: ['Café Espresso Doble', 'Cheesecake Frutos Rojos', 'Tiramisú Clásico'], weight: 16, anchorFollowProb: 0.71 },
      { items: ['Bowl Salmón Teriyaki', 'Té Verde Matcha Frío'], weight: 15, anchorFollowProb: 0.75 },
    ],
  },
  Telecomunicaciones: {
    catalog: [
      { name: 'Plan Fibra 600Mbps', category: 'Internet Hogar', price: 39.0 },
      { name: 'Router Wi-Fi 6 Mesh', category: 'Equipos', price: 89.0 },
      { name: 'Extensor Señal Dual Band', category: 'Equipos', price: 42.0 },
      { name: 'Plan Móvil Ilimitado 5G', category: 'Telefonía Móvil', price: 29.0 },
      { name: 'eSIM Roaming Internacional', category: 'Servicios', price: 18.0 },
      { name: 'Seguro Daño Accidental', category: 'Protección', price: 9.5 },
      { name: 'Paquete TV Streaming HD', category: 'Entretenimiento', price: 16.0 },
      { name: 'Decodificador 4K Android', category: 'Equipos', price: 55.0 },
      { name: 'Ciberseguridad Hogar DNS', category: 'Seguridad Digital', price: 6.0 },
      { name: 'Respaldo Nube 500GB', category: 'Cloud', price: 5.0 },
    ],
    bundles: [
      { items: ['Plan Fibra 600Mbps', 'Router Wi-Fi 6 Mesh', 'Ciberseguridad Hogar DNS'], weight: 26, anchorFollowProb: 0.78 },
      { items: ['Plan Fibra 600Mbps', 'Paquete TV Streaming HD', 'Decodificador 4K Android'], weight: 22, anchorFollowProb: 0.74 },
      { items: ['Plan Móvil Ilimitado 5G', 'Seguro Daño Accidental', 'eSIM Roaming Internacional'], weight: 21, anchorFollowProb: 0.71 },
      { items: ['Router Wi-Fi 6 Mesh', 'Extensor Señal Dual Band', 'Respaldo Nube 500GB'], weight: 16, anchorFollowProb: 0.68 },
      { items: ['Plan Móvil Ilimitado 5G', 'Respaldo Nube 500GB', 'Ciberseguridad Hogar DNS'], weight: 15, anchorFollowProb: 0.69 },
    ],
  },
};

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function buildCustomBlueprint(customProductsRaw: string): SectorBlueprint {
  const names = customProductsRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const uniqueNames = Array.from(new Set(names));
  const fallbackNames =
    uniqueNames.length >= 6
      ? uniqueNames
      : [
          'Producto Estrella A',
          'Producto Complementario B',
          'Servicio Premium C',
          'Accesorio Esencial D',
          'Paquete Básico E',
          'Garantía Extendida F',
          'Consumible G',
          'Kit Inicial H',
        ];

  const categories = ['Línea Principal', 'Complementos', 'Servicios', 'Premium'];
  const catalog: CatalogItem[] = fallbackNames.map((name, idx) => ({
    name,
    category: categories[idx % categories.length],
    price: Math.round((12 + (idx * 7.5)) * 100) / 100,
  }));

  const bundles: SectorBlueprint['bundles'] = [];
  for (let i = 0; i < Math.min(5, Math.floor(catalog.length / 2)); i++) {
    const a = catalog[i % catalog.length].name;
    const b = catalog[(i + 1) % catalog.length].name;
    const c = catalog[(i + 2) % catalog.length].name;
    bundles.push({
      items: Array.from(new Set([a, b, c])),
      weight: 20,
      anchorFollowProb: 0.76 - i * 0.03,
    });
  }

  return { catalog, bundles };
}

export function generateSyntheticTransactions(options: {
  sector: SectorId;
  recordCount: number;
  customProducts?: string;
  seed?: number;
}): TransactionRecord[] {
  const { sector, recordCount, customProducts = '', seed = Date.now() } = options;
  const blueprint =
    sector === 'Sector personalizado'
      ? buildCustomBlueprint(customProducts)
      : SECTOR_BLUEPRINTS[sector];

  const rand = createSeededRandom(seed);
  const itemLookup = new Map<string, CatalogItem>();
  for (const item of blueprint.catalog) {
    itemLookup.set(item.name, item);
  }

  const totalWeight = blueprint.bundles.reduce((acc, b) => acc + b.weight, 0);
  const pickBundle = () => {
    let r = rand() * totalWeight;
    for (const b of blueprint.bundles) {
      r -= b.weight;
      if (r <= 0) return b;
    }
    return blueprint.bundles[0];
  };

  const records: TransactionRecord[] = [];
  const baseDate = new Date('2026-10-01T09:00:00Z').getTime();
  const spanMs = 55 * 24 * 60 * 60 * 1000;
  let txCounter = 10001;

  while (records.length < recordCount) {
    const txId = `TRX-${txCounter++}`;
    const customerId = `CLI-${1000 + Math.floor(rand() * Math.max(150, Math.floor(recordCount / 6)))}`;

    // Realistic weekday/weekend and peak hour weighting
    const dayOffset = Math.floor(rand() * 55);
    const hourWeights = [8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21];
    const hour = hourWeights[Math.floor(rand() * hourWeights.length)];
    const minute = Math.floor(rand() * 60);
    const txDate = new Date(baseDate + (dayOffset * 24 * 60 * 60 * 1000) % spanMs);
    txDate.setUTCHours(hour, minute, 0, 0);
    const timestamp = txDate.toISOString();

    const basketSet = new Set<string>();
    const chosenBundle = pickBundle();

    if (rand() < 0.82) {
      // Anchor item
      basketSet.add(chosenBundle.items[0]);
      // Co-occurring items based on anchorFollowProb
      for (let i = 1; i < chosenBundle.items.length; i++) {
        if (rand() < chosenBundle.anchorFollowProb) {
          basketSet.add(chosenBundle.items[i]);
        }
      }
      // Occasional cross-bundle impulse item
      if (rand() < 0.28) {
        const extra = blueprint.catalog[Math.floor(rand() * blueprint.catalog.length)];
        basketSet.add(extra.name);
      }
    } else {
      // Random exploratory basket
      const count = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < count; i++) {
        const extra = blueprint.catalog[Math.floor(rand() * blueprint.catalog.length)];
        basketSet.add(extra.name);
      }
    }

    for (const productName of basketSet) {
      if (records.length >= recordCount) break;
      const meta = itemLookup.get(productName) ?? blueprint.catalog[0];
      const quantity = rand() < 0.82 ? 1 : 2 + Math.floor(rand() * 2);
      const unitPrice = meta.price;
      records.push({
        transactionId: txId,
        product: meta.name,
        category: meta.category,
        quantity,
        unitPrice,
        totalPrice: Math.round(unitPrice * quantity * 100) / 100,
        timestamp,
        customerId,
      });
    }
  }

  return records;
}
