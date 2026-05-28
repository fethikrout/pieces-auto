import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

const imageMap: Record<string, string[]> = {
  // ── Freinage ──────────────────────────────────────────────────────────────
  'plaquettes-frein-avant-peugeot-307-bosch':       ['/images/products/Pieces_Auto/Freinage/Kit_Disques_Plaquettes_Frein.png'],
  'plaquettes-frein-avant-renault-clio-brembo':     ['/images/products/Pieces_Auto/Freinage/Frein_Brembo_Jaune.png', '/images/products/Pieces_Auto/Freinage/Frein_Brembo_Jaune_2.png'],
  'plaquettes-frein-arriere-vw-golf-iv-bosch':      ['/images/products/Pieces_Auto/Freinage/Frein_Brembo_Jaune.png'],
  'disque-frein-avant-renault-megane-ii-brembo':    ['/images/products/Pieces_Auto/Freinage/Kit_Freinage_Haute_Performance.png'],
  'disque-frein-avant-peugeot-206-bosch':           ['/images/products/Pieces_Auto/Freinage/Kit_Disques_Plaquettes_Frein.png'],
  'kit-freins-arriere-dacia-logan':                 ['/images/products/Pieces_Auto/Freinage/Kit_Freinage_Haute_Performance.png'],
  'plaquettes-frein-avant-toyota-yaris-brembo':     ['/images/products/Pieces_Auto/Freinage/Plaquettes_Frein_Toyota_Yaris.png'],
  'disque-frein-avant-hyundai-i30-bosch':           ['/images/products/Freinage/etriedefrein2.png', '/images/products/Freinage/etriedefrein4.png'],
  'liquide-frein-dot4-bosch':                       ['/images/products/Pieces_Auto/Freinage/Liquide_Frein_DOT4_Bosch.png'],
  'cylindre-roue-arriere-peugeot-206-bosch':        ['/images/products/Pieces_Auto/Freinage/Cylindre_Roue_Arriere_Peugeot_206.png'],

  // ── Filtres ───────────────────────────────────────────────────────────────
  'filtre-huile-renault-clio-megane-mann':          ['/images/products/Pieces_Auto/Filtration/Filtre_Air_Renault_Clio_Megane.png'],
  'filtre-air-peugeot-206-207-mann':                ['/images/products/Pieces_Auto/Filtration/Filtre_Air_Peugeot_206_207.png'],
  'filtre-habitacle-vw-golf-v-mann':                ['/images/products/Pieces_Auto/Filtration/Filtre_Admission_Performance.png'],
  'filtre-carburant-diesel-renault-megane-bosch':   ['/images/products/Pieces_Auto/Filtration/Filtre_Regulateur_Carburant.png'],
  'filtre-air-toyota-yaris-mann':                   ['/images/products/Pieces_Auto/Filtration/Filtre_Admission_Performance_2.png'],
  'filtre-huile-vw-golf-iv-mann':                   ['/images/products/Pieces_Auto/Filtration/Filtre_Refroidisseur_Huile_Moteur.png'],
  'filtre-habitacle-hyundai-i20-mann':              ['/images/products/Pieces_Auto/Filtration/Filtre_Admission_Performance.png'],
  'filtre-carburant-peugeot-307-bosch':             ['/images/products/Pieces_Auto/Filtration/Filtre_Regulateur_Carburant.png'],
  'filtre-air-hyundai-elantra-mann':                ['/images/products/Pieces_Auto/Filtration/Filtre_Admission_Performance_2.png'],
  'filtre-huile-toyota-corolla-mann':               ['/images/products/Pieces_Auto/Filtration/Filtre_Air_Renault_Clio_Megane.png'],

  // ── Carrosserie ───────────────────────────────────────────────────────────
  'peinture-voiture-maxmayer-rouge-500ml':          ['/images/products/Carrosserie/Peinture-voiture-axmayer.png'],

  // ── Moteur ────────────────────────────────────────────────────────────────
  'joint-culasse-peugeot-206-14-mahle':             ['/images/products/Pieces_Auto/Moteur/Moteur_V8_Bleu.png'],
  'courroie-distribution-renault-clio-15dci-gates': ['/images/products/Pieces_Auto/Moteur/Moteur_Performance.png'],
  'kit-distribution-vw-golf-iv-19tdi-gates':        ['/images/products/Pieces_Auto/Moteur/Moteur_V8_Rouge.png', '/images/products/Pieces_Auto/Moteur/Moteur_V8_Rouge_2.png'],
  'bougie-allumage-ngk-peugeot-307-16':             ['/images/products/Pieces_Auto/Moteur/Moteur_V8_Bleu.png'],
  'pompe-huile-renault-megane-ii-febi':             ['/images/products/Pieces_Auto/Moteur/Moteur_V8_Rouge.png'],
  'kit-joint-moteur-toyota-corolla-18-mahle':       ['/images/products/Pieces_Auto/Moteur/Moteur_V8_Rouge_2.png'],
  'bougie-prechauffage-diesel-bosch':               ['/images/products/Pieces_Auto/Moteur/Moteur_V8_Bleu.png'],
  'kit-distribution-peugeot-307-20hdi-gates':       ['/images/products/Pieces_Auto/Moteur/Moteur_Performance.png', '/images/products/Pieces_Auto/Moteur/Moteur_V8_Rouge.png'],
  'joint-spi-vilebrequin-renault-15dci-mahle':      ['/images/products/Pieces_Auto/Moteur/Moteur_V8_Bleu.png'],
  'segment-moteur-peugeot-206-14-mahle':            ['/images/products/Pieces_Auto/Moteur/Moteur_V8_Rouge_2.png'],

  // ── Suspension ────────────────────────────────────────────────────────────
  'amortisseur-avant-peugeot-206-monroe':           ['/images/products/Suspension/amortisseur1.png', '/images/products/Suspension/amortisseur2.png'],
  'amortisseur-arriere-renault-clio-ii-monroe':     ['/images/products/Suspension/amortisseur3.png'],
  'rotule-direction-vw-golf-iv-febi':               ['/images/products/Pieces_Auto/Suspension/Kit_Train_Arriere_Performance.png'],
  'silent-bloc-avant-renault-megane-ii-febi':       ['/images/products/Pieces_Auto/Suspension/Kit_Train_Arriere_Performance.png'],
  'amortisseur-avant-vw-golf-v-sachs':              ['/images/products/Pieces_Auto/Suspension/Kit_Combine_Filete_Performance.png', '/images/products/Pieces_Auto/Suspension/Suspension_Coilover.png'],
  'ressort-helicoidaux-avant-peugeot-307-monroe':   ['/images/products/Pieces_Auto/Suspension/Suspension_Coilover.png'],
  'rotule-direction-ford-focus-ii-febi':            ['/images/products/Pieces_Auto/Suspension/Kit_Train_Arriere_Performance_2.png'],
  'amortisseur-arriere-toyota-corolla-monroe':      ['/images/products/Suspension/amortisseur2.png'],
  'kit-silent-bloc-hyundai-i30-febi':               ['/images/products/Pieces_Auto/Suspension/Kit_Train_Arriere_Performance_2.png'],
  'rotule-suspension-citroen-c3-febi':              ['/images/products/Pieces_Auto/Suspension/Kit_Train_Arriere_Performance.png'],

  // ── Transmission / Embrayage ──────────────────────────────────────────────
  'roulement-roue-avant-peugeot-206-skf':           ['/images/products/Pieces_Auto/Kit_Entretien/Kit_Entretien_Renault_Clio.png'],
  'kit-embrayage-peugeot-307-16-sachs':             ['/images/products/Pieces_Auto/Embrayage/Kit_Embrayage_Performance.png', '/images/products/Pieces_Auto/Embrayage/Kit_Embrayage_Performance_2.png'],
  'kit-embrayage-renault-megane-ii-sachs':          ['/images/products/Pieces_Auto/Embrayage/Kit_Embrayage_Performance.png'],
  'roulement-roue-arriere-vw-golf-iv-skf':          ['/images/products/Pieces_Auto/Kit_Entretien/Kit_Entretien_Complet_VW.png'],
  'kit-embrayage-dacia-logan-sachs':                ['/images/products/Pieces_Auto/Embrayage/Kit_Embrayage_Performance_2.png'],

  // ── Echappement ───────────────────────────────────────────────────────────
  'silencieux-arriere-renault-clio-iii':            ['/images/products/Pieces_Auto/Echappement/Silencieux_Arriere_Peugeot_307.png'],
  'tuyau-intermediaire-vw-golf-iv-19tdi':           ['/images/products/Pieces_Auto/Echappement/Tuyau_Intermediaire_VW_Golf4.png'],
  'silencieux-arriere-peugeot-307-20hdi':           ['/images/products/Pieces_Auto/Echappement/Silencieux_Arriere_Peugeot_307.png'],
  'collecteur-echappement-renault-megane-ii':       ['/images/products/Pieces_Auto/Echappement/Collecteur_Echappement_Renault_Megane2.png'],
  'silencieux-avant-toyota-yaris':                  ['/images/products/Pieces_Auto/Echappement/Silencieux_Arriere_Peugeot_307.png'],

  // ── Moto ──────────────────────────────────────────────────────────────────
  'plaquettes-frein-moto-avant-brembo':             ['/images/products/Moto/1779462552752-d58hnvph5h7.png'],
  'disque-frein-moto-avant-brembo':                 ['/images/products/Moto/1779462559770-qtrv3qpsfy.png'],
  'amortisseur-arriere-moto-universal-monroe':      ['/images/products/Moto/1779462569711-ddp399oav4p.png'],
}

async function main() {
  let updated = 0
  for (const [slug, images] of Object.entries(imageMap)) {
    try {
      await prisma.product.update({ where: { slug }, data: { images } })
      updated++
    } catch {
      console.warn(`⚠️  Produit introuvable: ${slug}`)
    }
  }
  console.log(`✅ ${updated} produits mis à jour avec des images.`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
