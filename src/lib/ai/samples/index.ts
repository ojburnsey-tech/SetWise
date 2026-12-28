import type { PaperKind } from "@/lib/papers/types";
import type { GeneratedQuestion, Plan } from "../schemas";
import biologyAs from "./biology-as.json";
import biologyGcse from "./biology-gcse.json";
import businessA2 from "./business-a2.json";
import businessA22 from "./business-a22.json";
import businessA2Mock from "./business-a2-mock.json";
import businessA22Mock from "./business-a22-mock.json";
import businessAs from "./business-as.json";
import businessAs2 from "./business-as2.json";
import businessAs2Mock from "./business-as2-mock.json";
import businessAsMock from "./business-as-mock.json";
import businessGcse from "./business-gcse.json";
import businessGcseQuiz from "./business-gcse-quiz.json";
import chemistryA2 from "./chemistry-a2.json";
import chemistryGcse from "./chemistry-gcse.json";
import chemistryGcseUnit1 from "./chemistry-gcse-unit1.json";
import digitalGcse from "./digital-gcse.json";
import digitalGcseMock from "./digital-gcse-mock.json";
import doubleAwardBiology from "./double-award-biology.json";
import doubleAwardChemistry from "./double-award-chemistry.json";
import doubleAwardPhysics from "./double-award-physics.json";
import dramaGcse from "./drama-gcse.json";
import economicsA2 from "./economics-a2.json";
import economicsAs from "./economics-as.json";
import englishLanguageGcse from "./english-language-gcse.json";
import frenchGcse from "./french-gcse.json";
import geographyAs from "./geography-as.json";
import geographyGcse from "./geography-gcse.json";
import geographyGcseUnit2 from "./geography-gcse-unit2.json";
import healthAs from "./health-as.json";
import historyAs from "./history-as.json";
import historyGcse from "./history-gcse.json";
import lifeAndWorkGcse from "./life-and-work-gcse.json";
import literatureGcse from "./literature-gcse.json";
import mathsAs from "./maths-as.json";
import mathsGcse from "./maths-gcse.json";
import mathsGcseM2 from "./maths-gcse-m2.json";
import mathsGcseM3 from "./maths-gcse-m3.json";
import physicalEducationGcse from "./physical-education-gcse.json";
import physicsAs from "./physics-as.json";
import physicsGcse from "./physics-gcse.json";
import physicsGcseUnit2 from "./physics-gcse-unit2.json";
import politicsAs from "./politics-as.json";
import religiousStudiesGcse from "./religious-studies-gcse.json";
import spanishGcse from "./spanish-gcse.json";
import ssdA2 from "./ssd-a2.json";
import ssdAs from "./ssd-as.json";
import agricultureGcse from "./agriculture-gcse.json";
import economicsGcse from "./economics-gcse.json";
import englishLiteratureAs from "./english-literature-as.json";
import politicsGcse from "./politics-gcse.json";
import professionalBusinessServicesAs from "./professional-business-services-as.json";
import religiousStudiesAs from "./religious-studies-as.json";
import hospitalityGcse from "./hospitality-gcse.json";
import healthSocialCareGcse from "./health-social-care-gcse.json";
import movingImageArtsAs from "./moving-image-arts-as.json";
import movingImageArtsGcse from "./moving-image-arts-gcse.json";
import musicAs from "./music-as.json";
import artAndDesignAs from "./art-and-design-as.json";
import artAndDesignGcse from "./art-and-design-gcse.json";
import contemporaryCraftsGcse from "./contemporary-crafts-gcse.json";
import musicGcse from "./music-gcse.json";
import leisureTourismGcse from "./leisure-tourism-gcse.json";
import technologyAndDesignAs from "./technology-and-design-as.json";
import dramaGcseBloodBrothers from "./drama-gcse-blood-brothers.json";
import scienceSingleAwardGcse from "./science-single-award-gcse.json";
import childDevelopmentGcse from "./child-development-gcse.json";
import businessCommunicationSystemsGcse from "./business-communication-systems-gcse.json";
import frenchAs from "./french-as.json";
import germanAs from "./german-as.json";
import germanGcse from "./german-gcse.json";
import irishAs from "./irish-as.json";
import irishGcse from "./irish-gcse.json";
import spanishAs from "./spanish-as.json";
import digitalTechnologyAs from "./digital-technology-as.json";
import nutritionFoodScienceAs from "./nutrition-food-science-as.json";
import sportsScienceAs from "./sports-science-as.json";
import lifeHealthSciencesAs from "./life-health-sciences-as.json";
import environmentalTechnologyAs from "./environmental-technology-as.json";
import foodNutritionGcse from "./food-nutrition-gcse.json";
import motorVehicleGcse from "./motor-vehicle-gcse.json";
import constructionGcse from "./construction-gcse.json";
import engineeringManufacturingGcse from "./engineering-manufacturing-gcse.json";
import technologyAndDesignGcse from "./technology-and-design-gcse.json";
import furtherMathsGcse from "./further-maths-gcse.json";
import furtherMathsAs from "./further-maths-as.json";
import statisticsGcse from "./statistics-gcse.json";
import gaeilgeGcse from "./gaeilge-gcse.json";
import businessGcseUnit1Mock from "./business-gcse-unit1-mock.json";
import businessGcseUnit2Mock from "./business-gcse-unit2-mock.json";
import economicsAs1Mock from "./economics-as1-mock.json";
import economicsAs2Mock from "./economics-as2-mock.json";
import economicsA21Mock from "./economics-a21-mock.json";
import economicsA22Mock from "./economics-a22-mock.json";
import economicsGcsePaper1Mock from "./economics-gcse-paper1-mock.json";
import geographyGcseUnit1Mock from "./geography-gcse-unit1-mock.json";
import geographyGcseUnit2Mock from "./geography-gcse-unit2-mock.json";
import geographyGcseUnit3Mock from "./geography-gcse-unit3-mock.json";
import politicsAs1Mock from "./politics-as1-mock.json";
import politicsAs2Mock from "./politics-as2-mock.json";
import politicsGcseUnit2Mock from "./politics-gcse-unit2-mock.json";
import politicsA21Mock from "./politics-a21-mock.json";
import politicsA22Mock from "./politics-a22-mock.json";
import geographyAs1Mock from "./geography-as1-mock.json";
import geographyAs2Mock from "./geography-as2-mock.json";
import geographyAs3Mock from "./geography-as3-mock.json";
import geographyA21Mock from "./geography-a21-mock.json";
import geographyA22Mock from "./geography-a22-mock.json";
import geographyA23Mock from "./geography-a23-mock.json";
import englishLanguageGcseUnit1Mock from "./english-language-gcse-unit1-mock.json";
import englishLanguageGcseUnit4Mock from "./english-language-gcse-unit4-mock.json";
import englishLiteratureGcseUnit1Mock from "./english-literature-gcse-unit1-mock.json";
import englishLiteratureGcseUnit2Mock from "./english-literature-gcse-unit2-mock.json";
import englishLiteratureAs1Mock from "./english-literature-as1-mock.json";
import englishLiteratureA21Mock from "./english-literature-a21-mock.json";
import englishLiteratureA22Mock from "./english-literature-a22-mock.json";
import mathsAs1Mock from "./maths-as1-mock.json";
import mathsAs2Mock from "./maths-as2-mock.json";
import mathsA21Mock from "./maths-a21-mock.json";
import mathsA22Mock from "./maths-a22-mock.json";
import furtherMathsAs2Mock from "./further-maths-as2-mock.json";
import furtherMathsA21Mock from "./further-maths-a21-mock.json";
import furtherMathsA22Mock from "./further-maths-a22-mock.json";
import furtherMathsGcseUnit2Mock from "./further-maths-gcse-unit2-mock.json";
import furtherMathsGcseUnit3Mock from "./further-maths-gcse-unit3-mock.json";
import furtherMathsGcseUnit4Mock from "./further-maths-gcse-unit4-mock.json";
import mathsGcseM1Mock from "./maths-gcse-m1-mock.json";
import mathsGcseM5p1fMock from "./maths-gcse-m5p1f-mock.json";
import mathsGcseM5p2fMock from "./maths-gcse-m5p2f-mock.json";
import mathsGcseM2Mock from "./maths-gcse-m2-mock.json";
import mathsGcseM3Mock from "./maths-gcse-m3-mock.json";
import mathsGcseM4Mock from "./maths-gcse-m4-mock.json";
import mathsGcseM6p1fMock from "./maths-gcse-m6p1f-mock.json";
import mathsGcseM6p2fMock from "./maths-gcse-m6p2f-mock.json";
import mathsGcseM7p1hMock from "./maths-gcse-m7p1h-mock.json";
import mathsGcseM7p2hMock from "./maths-gcse-m7p2h-mock.json";
import mathsGcseM8p1hMock from "./maths-gcse-m8p1h-mock.json";
import mathsGcseM8p2hMock from "./maths-gcse-m8p2h-mock.json";
import statisticsGcseUnit1fMock from "./statistics-gcse-unit1f-mock.json";
import statisticsGcseUnit2fMock from "./statistics-gcse-unit2f-mock.json";
import statisticsGcseUnit2hMock from "./statistics-gcse-unit2h-mock.json";
import biologyAs1Mock from "./biology-as1-mock.json";
import biologyAs2Mock from "./biology-as2-mock.json";
import biologyAs3Mock from "./biology-as3-mock.json";
import biologyA21Mock from "./biology-a21-mock.json";
import biologyA22Mock from "./biology-a22-mock.json";
import biologyA23Mock from "./biology-a23-mock.json";
import chemistryAs1Mock from "./chemistry-as1-mock.json";
import chemistryAs2Mock from "./chemistry-as2-mock.json";
import chemistryAs3Mock from "./chemistry-as3-mock.json";
import chemistryA21Mock from "./chemistry-a21-mock.json";
import chemistryA22Mock from "./chemistry-a22-mock.json";
import chemistryA23Mock from "./chemistry-a23-mock.json";
import physicsAs1Mock from "./physics-as1-mock.json";
import physicsAs2Mock from "./physics-as2-mock.json";
import physicsAs3Mock from "./physics-as3-mock.json";
import physicsA21Mock from "./physics-a21-mock.json";
import physicsA22Mock from "./physics-a22-mock.json";
import physicsA23Mock from "./physics-a23-mock.json";
import biologyGcseU1fMock from "./biology-gcse-u1f-mock.json";
import biologyGcseU1hMock from "./biology-gcse-u1h-mock.json";
import biologyGcseU2fMock from "./biology-gcse-u2f-mock.json";
import biologyGcseU2hMock from "./biology-gcse-u2h-mock.json";
import biologyGcseU3fMock from "./biology-gcse-u3f-mock.json";
import biologyGcseU3hMock from "./biology-gcse-u3h-mock.json";
import chemistryGcseU1fMock from "./chemistry-gcse-u1f-mock.json";
import chemistryGcseU1hMock from "./chemistry-gcse-u1h-mock.json";
import chemistryGcseU2fMock from "./chemistry-gcse-u2f-mock.json";
import chemistryGcseU2hMock from "./chemistry-gcse-u2h-mock.json";
import chemistryGcseU3fMock from "./chemistry-gcse-u3f-mock.json";
import chemistryGcseU3hMock from "./chemistry-gcse-u3h-mock.json";
import physicsGcseU1fMock from "./physics-gcse-u1f-mock.json";
import physicsGcseU1hMock from "./physics-gcse-u1h-mock.json";
import physicsGcseU2fMock from "./physics-gcse-u2f-mock.json";
import physicsGcseU2hMock from "./physics-gcse-u2h-mock.json";
import physicsGcseU3fMock from "./physics-gcse-u3f-mock.json";
import physicsGcseU3hMock from "./physics-gcse-u3h-mock.json";
import doubleAwardB1fMock from "./double-award-b1f-mock.json";
import doubleAwardB1hMock from "./double-award-b1h-mock.json";
import doubleAwardC1fMock from "./double-award-c1f-mock.json";
import doubleAwardC1hMock from "./double-award-c1h-mock.json";
import doubleAwardP1fMock from "./double-award-p1f-mock.json";
import doubleAwardP1hMock from "./double-award-p1h-mock.json";
import doubleAwardB2fMock from "./double-award-b2f-mock.json";
import doubleAwardB2hMock from "./double-award-b2h-mock.json";
import doubleAwardC2fMock from "./double-award-c2f-mock.json";
import doubleAwardC2hMock from "./double-award-c2h-mock.json";
import doubleAwardP2fMock from "./double-award-p2f-mock.json";
import doubleAwardP2hMock from "./double-award-p2h-mock.json";
import doubleAward7bfMock from "./double-award-7bf-mock.json";
import doubleAward7bhMock from "./double-award-7bh-mock.json";
import doubleAward7cfMock from "./double-award-7cf-mock.json";
import doubleAward7chMock from "./double-award-7ch-mock.json";
import doubleAward7pfMock from "./double-award-7pf-mock.json";
import doubleAward7phMock from "./double-award-7ph-mock.json";
import singleAward1fMock from "./single-award-1f-mock.json";
import singleAward2fMock from "./single-award-2f-mock.json";
import singleAward2hMock from "./single-award-2h-mock.json";
import singleAward3fMock from "./single-award-3f-mock.json";
import singleAward3hMock from "./single-award-3h-mock.json";
import singleAward4bfMock from "./single-award-4bf-mock.json";
import singleAward4bhMock from "./single-award-4bh-mock.json";
import lifeHealthAs2Mock from "./life-health-as2-mock.json";
import lifeHealthAs5Mock from "./life-health-as5-mock.json";
import lifeHealthA22Mock from "./life-health-a22-mock.json";
import lifeHealthA23Mock from "./life-health-a23-mock.json";
import lifeHealthA24Mock from "./life-health-a24-mock.json";
import lifeHealthA25Mock from "./life-health-a25-mock.json";
import digitalTechnologyAs2Mock from "./digital-technology-as2-mock.json";
import digitalTechnologyA21Mock from "./digital-technology-a21-mock.json";
import digitalGcseU1Mock from "./digital-gcse-u1-mock.json";
import digitalGcseU2Mock from "./digital-gcse-u2-mock.json";
import ssdAs1Mock from "./ssd-as1-mock.json";
import ssdA21Mock from "./ssd-a21-mock.json";
import technologyAs1p2Mock from "./technology-as1p2-mock.json";
import technologyA21Mock from "./technology-a21-mock.json";
import envTechA21Mock from "./env-tech-a21-mock.json";
import technologyGcseU2aMock from "./technology-gcse-u2a-mock.json";
import technologyGcseU2bMock from "./technology-gcse-u2b-mock.json";
import technologyGcseU2cMock from "./technology-gcse-u2c-mock.json";
import agricultureU2Mock from "./agriculture-u2-mock.json";
import childDevelopmentU2Mock from "./child-development-u2-mock.json";
import constructionU2Mock from "./construction-u2-mock.json";
import hospitalityU2Mock from "./hospitality-u2-mock.json";
import leisureU2Mock from "./leisure-u2-mock.json";
import frenchGcseU3fMock from "./french-gcse-u3f-mock.json";
import frenchGcseU3hMock from "./french-gcse-u3h-mock.json";
import frenchGcseU4fMock from "./french-gcse-u4f-mock.json";
import frenchGcseU4hMock from "./french-gcse-u4h-mock.json";
import gaeilgeGcseP1Mock from "./gaeilge-gcse-p1-mock.json";
import germanGcseU3fMock from "./german-gcse-u3f-mock.json";
import germanGcseU3hMock from "./german-gcse-u3h-mock.json";
import germanGcseU4fMock from "./german-gcse-u4f-mock.json";
import irishGcseU3fMock from "./irish-gcse-u3f-mock.json";
import irishGcseU3hMock from "./irish-gcse-u3h-mock.json";
import irishGcseU4fMock from "./irish-gcse-u4f-mock.json";
import spanishGcseU3fMock from "./spanish-gcse-u3f-mock.json";
import spanishGcseU3hMock from "./spanish-gcse-u3h-mock.json";
import spanishGcseU4fMock from "./spanish-gcse-u4f-mock.json";
import spanishGcseU4hMock from "./spanish-gcse-u4h-mock.json";
import frenchA22Mock from "./french-a22-mock.json";
import frenchA23Mock from "./french-a23-mock.json";
import frenchAs2Mock from "./french-as2-mock.json";
import germanA22Mock from "./german-a22-mock.json";
import germanA23Mock from "./german-a23-mock.json";
import germanAs2Mock from "./german-as2-mock.json";
import irishA22Mock from "./irish-a22-mock.json";
import irishA23Mock from "./irish-a23-mock.json";
import irishAs2Mock from "./irish-as2-mock.json";
import spanishA22Mock from "./spanish-a22-mock.json";
import spanishA23Mock from "./spanish-a23-mock.json";
import spanishAs2Mock from "./spanish-as2-mock.json";
import historyAs1O1Mock from "./history-as1-o1-mock.json";
import historyAs1O2Mock from "./history-as1-o2-mock.json";
import historyAs1O3Mock from "./history-as1-o3-mock.json";
import historyAs1O4Mock from "./history-as1-o4-mock.json";
import historyAs1O5Mock from "./history-as1-o5-mock.json";
import historyAs2O1Mock from "./history-as2-o1-mock.json";
import historyAs2O2Mock from "./history-as2-o2-mock.json";
import historyAs2O3Mock from "./history-as2-o3-mock.json";
import historyAs2O4Mock from "./history-as2-o4-mock.json";
import historyAs2O5Mock from "./history-as2-o5-mock.json";
import historyAs2O6Mock from "./history-as2-o6-mock.json";
import historyA21O1Mock from "./history-a21-o1-mock.json";
import historyA21O2Mock from "./history-a21-o2-mock.json";
import historyA21O3Mock from "./history-a21-o3-mock.json";
import historyA21O4Mock from "./history-a21-o4-mock.json";
import historyA21O5Mock from "./history-a21-o5-mock.json";
import historyA22O1Mock from "./history-a22-o1-mock.json";
import historyA22O2Mock from "./history-a22-o2-mock.json";
import historyA22O3Mock from "./history-a22-o3-mock.json";
import historyA22O4Mock from "./history-a22-o4-mock.json";
import historyGcseGer20Mock from "./history-gcse-ger20-mock.json";
import historyGcseGer65Mock from "./history-gcse-ger65-mock.json";
import historyGcseUsa20Mock from "./history-gcse-usa20-mock.json";
import historyGcseUsa65Mock from "./history-gcse-usa65-mock.json";
import historyGcseU2Mock from "./history-gcse-u2-mock.json";
import religiousStudiesAs2Mock from "./religious-studies-as2-mock.json";
import religiousStudiesAs3Mock from "./religious-studies-as3-mock.json";
import religiousStudiesAs4Mock from "./religious-studies-as4-mock.json";
import religiousStudiesAs5Mock from "./religious-studies-as5-mock.json";
import religiousStudiesAs6Mock from "./religious-studies-as6-mock.json";
import religiousStudiesAs7Mock from "./religious-studies-as7-mock.json";
import religiousStudiesAs8Mock from "./religious-studies-as8-mock.json";
import religiousStudiesA21Mock from "./religious-studies-a21-mock.json";
import religiousStudiesA22Mock from "./religious-studies-a22-mock.json";
import religiousStudiesA23Mock from "./religious-studies-a23-mock.json";
import religiousStudiesA24Mock from "./religious-studies-a24-mock.json";
import religiousStudiesA25Mock from "./religious-studies-a25-mock.json";
import religiousStudiesA26Mock from "./religious-studies-a26-mock.json";
import religiousStudiesA27Mock from "./religious-studies-a27-mock.json";
import religiousStudiesA28Mock from "./religious-studies-a28-mock.json";
import religiousStudiesGcseU1Mock from "./religious-studies-gcse-u1-mock.json";
import religiousStudiesGcseU2aMock from "./religious-studies-gcse-u2a-mock.json";
import religiousStudiesGcseU2bMock from "./religious-studies-gcse-u2b-mock.json";
import religiousStudiesGcseU3Mock from "./religious-studies-gcse-u3-mock.json";
import religiousStudiesGcseU4Mock from "./religious-studies-gcse-u4-mock.json";
import religiousStudiesGcseU5Mock from "./religious-studies-gcse-u5-mock.json";
import religiousStudiesGcseU6Mock from "./religious-studies-gcse-u6-mock.json";
import religiousStudiesGcseU7Mock from "./religious-studies-gcse-u7-mock.json";
import religiousStudiesGcseU8Mock from "./religious-studies-gcse-u8-mock.json";
import religiousStudiesGcseU9Mock from "./religious-studies-gcse-u9-mock.json";
import healthAs3Mock from "./health-as3-mock.json";
import healthAs5Mock from "./health-as5-mock.json";
import healthAs7Mock from "./health-as7-mock.json";
import healthA23Mock from "./health-a23-mock.json";
import healthA26Mock from "./health-a26-mock.json";
import healthA27Mock from "./health-a27-mock.json";
import llwU1Mock from "./llw-u1-mock.json";
import llwU2Mock from "./llw-u2-mock.json";
import llwU3Mock from "./llw-u3-mock.json";
import peGcseC1Mock from "./pe-gcse-c1-mock.json";
import peGcseC2Mock from "./pe-gcse-c2-mock.json";
import nutritionAs1Mock from "./nutrition-as1-mock.json";
import nutritionA21Mock from "./nutrition-a21-mock.json";
import sportsScienceA22Mock from "./sports-science-a22-mock.json";
import pbsAs3Mock from "./pbs-as3-mock.json";
import pbsA21Mock from "./pbs-a21-mock.json";
import pbsA22Mock from "./pbs-a22-mock.json";
import businessCommunicationSystemsGcseU1 from "./business-communication-systems-gcse-u1.json";
import ssdAs2 from "./ssd-as2.json";
import artAndDesignA2 from "./art-and-design-a2.json";
import musicA2 from "./music-a2.json";
import movingImageArtsA2 from "./moving-image-arts-a2.json";
import technologyAs1p2MechanicalMock from "./technology-as1p2-mechanical-mock.json";
import technologyAs1p2ProductMock from "./technology-as1p2-product-mock.json";
import technologyA21ElectronicMock from "./technology-a21-electronic-mock.json";
import technologyA21ProductMock from "./technology-a21-product-mock.json";
import biologyGcseB from "./version-b/biology-gcse.json";
import businessA2B from "./version-b/business-a2.json";
import businessA22B from "./version-b/business-a22.json";
import businessAsB from "./version-b/business-as.json";
import businessAs2B from "./version-b/business-as2.json";
import businessGcseB from "./version-b/business-gcse.json";
import chemistryGcseB from "./version-b/chemistry-gcse.json";
import digitalGcseB from "./version-b/digital-gcse.json";
import doubleAwardBiologyB from "./version-b/double-award-biology.json";
import doubleAwardChemistryB from "./version-b/double-award-chemistry.json";
import doubleAwardPhysicsB from "./version-b/double-award-physics.json";
import geographyGcseB from "./version-b/geography-gcse.json";
import historyGcseB from "./version-b/history-gcse.json";
import mathsGcseM3B from "./version-b/maths-gcse-m3.json";
import mathsGcseB from "./version-b/maths-gcse.json";
import physicsGcseB from "./version-b/physics-gcse.json";
import businessA2BRemade from "./version-b-remade/business-a2.json";
import businessA2Remade from "./remade/business-a2.json";
import businessA22BRemade from "./version-b-remade/business-a22.json";
import businessA22Remade from "./remade/business-a22.json";
import businessAsBRemade from "./version-b-remade/business-as.json";
import businessAsRemade from "./remade/business-as.json";
import businessAs2BRemade from "./version-b-remade/business-as2.json";
import businessAs2Remade from "./remade/business-as2.json";

export type Sample = {
  subject: string;
  unit: string;
  kind: PaperKind;
  marks: number;
  minutes: number;
  plan: Plan;
  questions: GeneratedQuestion[];
  versionB?: { plan: Plan; questions: GeneratedQuestion[]; remade?: GeneratedQuestion[] };
  remade?: GeneratedQuestion[];
};

export const SAMPLES = [
  biologyAs,
  { ...biologyGcse, versionB: biologyGcseB },
  { ...businessA2, versionB: { ...businessA2B, remade: businessA2BRemade }, remade: businessA2Remade },
  { ...businessA22, versionB: { ...businessA22B, remade: businessA22BRemade }, remade: businessA22Remade },
  { ...businessAs, versionB: { ...businessAsB, remade: businessAsBRemade }, remade: businessAsRemade },
  { ...businessAs2, versionB: { ...businessAs2B, remade: businessAs2BRemade }, remade: businessAs2Remade },
  businessA2Mock,
  businessA22Mock,
  businessAsMock,
  businessAs2Mock,
  { ...businessGcse, versionB: businessGcseB },
  businessGcseQuiz,
  chemistryA2,
  { ...chemistryGcse, versionB: chemistryGcseB },
  chemistryGcseUnit1,
  { ...digitalGcse, versionB: digitalGcseB },
  digitalGcseMock,
  { ...doubleAwardBiology, versionB: doubleAwardBiologyB },
  { ...doubleAwardChemistry, versionB: doubleAwardChemistryB },
  { ...doubleAwardPhysics, versionB: doubleAwardPhysicsB },
  dramaGcse,
  economicsA2,
  economicsAs,
  englishLanguageGcse,
  frenchGcse,
  geographyAs,
  { ...geographyGcse, versionB: geographyGcseB },
  geographyGcseUnit2,
  healthAs,
  historyAs,
  { ...historyGcse, versionB: historyGcseB },
  lifeAndWorkGcse,
  literatureGcse,
  mathsAs,
  { ...mathsGcse, versionB: mathsGcseB },
  mathsGcseM2,
  { ...mathsGcseM3, versionB: mathsGcseM3B },
  physicalEducationGcse,
  physicsAs,
  { ...physicsGcse, versionB: physicsGcseB },
  physicsGcseUnit2,
  politicsAs,
  religiousStudiesGcse,
  spanishGcse,
  ssdA2,
  ssdAs,
  agricultureGcse,
  economicsGcse,
  englishLiteratureAs,
  politicsGcse,
  professionalBusinessServicesAs,
  religiousStudiesAs,
  hospitalityGcse,
  healthSocialCareGcse,
  movingImageArtsAs,
  movingImageArtsGcse,
  musicAs,
  artAndDesignAs,
  artAndDesignGcse,
  contemporaryCraftsGcse,
  musicGcse,
  leisureTourismGcse,
  technologyAndDesignAs,
  dramaGcseBloodBrothers,
  scienceSingleAwardGcse,
  childDevelopmentGcse,
  businessCommunicationSystemsGcse,
  frenchAs,
  germanAs,
  germanGcse,
  irishAs,
  irishGcse,
  spanishAs,
  digitalTechnologyAs,
  nutritionFoodScienceAs,
  sportsScienceAs,
  lifeHealthSciencesAs,
  environmentalTechnologyAs,
  foodNutritionGcse,
  motorVehicleGcse,
  constructionGcse,
  engineeringManufacturingGcse,
  technologyAndDesignGcse,
  furtherMathsGcse,
  furtherMathsAs,
  statisticsGcse,
  gaeilgeGcse,
  businessGcseUnit1Mock,
  businessGcseUnit2Mock,
  economicsAs1Mock,
  economicsAs2Mock,
  economicsA21Mock,
  economicsA22Mock,
  economicsGcsePaper1Mock,
  geographyGcseUnit1Mock,
  geographyGcseUnit2Mock,
  geographyGcseUnit3Mock,
  politicsAs1Mock,
  politicsAs2Mock,
  politicsGcseUnit2Mock,
  politicsA21Mock,
  politicsA22Mock,
  geographyAs1Mock,
  geographyAs2Mock,
  geographyAs3Mock,
  geographyA21Mock,
  geographyA22Mock,
  geographyA23Mock,
  englishLanguageGcseUnit1Mock,
  englishLanguageGcseUnit4Mock,
  englishLiteratureGcseUnit1Mock,
  englishLiteratureGcseUnit2Mock,
  englishLiteratureAs1Mock,
  englishLiteratureA21Mock,
  englishLiteratureA22Mock,
  mathsAs1Mock,
  mathsAs2Mock,
  mathsA21Mock,
  mathsA22Mock,
  furtherMathsAs2Mock,
  furtherMathsA21Mock,
  furtherMathsA22Mock,
  furtherMathsGcseUnit2Mock,
  furtherMathsGcseUnit3Mock,
  furtherMathsGcseUnit4Mock,
  mathsGcseM1Mock,
  mathsGcseM5p1fMock,
  mathsGcseM5p2fMock,
  mathsGcseM2Mock,
  mathsGcseM3Mock,
  mathsGcseM4Mock,
  mathsGcseM6p1fMock,
  mathsGcseM6p2fMock,
  mathsGcseM7p1hMock,
  mathsGcseM7p2hMock,
  mathsGcseM8p1hMock,
  mathsGcseM8p2hMock,
  statisticsGcseUnit1fMock,
  statisticsGcseUnit2fMock,
  statisticsGcseUnit2hMock,
  biologyAs1Mock,
  biologyAs2Mock,
  biologyAs3Mock,
  biologyA21Mock,
  biologyA22Mock,
  biologyA23Mock,
  chemistryAs1Mock,
  chemistryAs2Mock,
  chemistryAs3Mock,
  chemistryA21Mock,
  chemistryA22Mock,
  chemistryA23Mock,
  physicsAs1Mock,
  physicsAs2Mock,
  physicsAs3Mock,
  physicsA21Mock,
  physicsA22Mock,
  physicsA23Mock,
  biologyGcseU1fMock,
  biologyGcseU1hMock,
  biologyGcseU2fMock,
  biologyGcseU2hMock,
  biologyGcseU3fMock,
  biologyGcseU3hMock,
  chemistryGcseU1fMock,
  chemistryGcseU1hMock,
  chemistryGcseU2fMock,
  chemistryGcseU2hMock,
  chemistryGcseU3fMock,
  chemistryGcseU3hMock,
  physicsGcseU1fMock,
  physicsGcseU1hMock,
  physicsGcseU2fMock,
  physicsGcseU2hMock,
  physicsGcseU3fMock,
  physicsGcseU3hMock,
  doubleAwardB1fMock,
  doubleAwardB1hMock,
  doubleAwardC1fMock,
  doubleAwardC1hMock,
  doubleAwardP1fMock,
  doubleAwardP1hMock,
  doubleAwardB2fMock,
  doubleAwardB2hMock,
  doubleAwardC2fMock,
  doubleAwardC2hMock,
  doubleAwardP2fMock,
  doubleAwardP2hMock,
  doubleAward7bfMock,
  doubleAward7bhMock,
  doubleAward7cfMock,
  doubleAward7chMock,
  doubleAward7pfMock,
  doubleAward7phMock,
  singleAward1fMock,
  singleAward2fMock,
  singleAward2hMock,
  singleAward3fMock,
  singleAward3hMock,
  singleAward4bfMock,
  singleAward4bhMock,
  lifeHealthAs2Mock,
  lifeHealthAs5Mock,
  lifeHealthA22Mock,
  lifeHealthA23Mock,
  lifeHealthA24Mock,
  lifeHealthA25Mock,
  digitalTechnologyAs2Mock,
  digitalTechnologyA21Mock,
  digitalGcseU1Mock,
  digitalGcseU2Mock,
  ssdAs1Mock,
  ssdA21Mock,
  technologyAs1p2Mock,
  technologyA21Mock,
  envTechA21Mock,
  technologyGcseU2aMock,
  technologyGcseU2bMock,
  technologyGcseU2cMock,
  agricultureU2Mock,
  childDevelopmentU2Mock,
  constructionU2Mock,
  hospitalityU2Mock,
  leisureU2Mock,
  frenchGcseU3fMock,
  frenchGcseU3hMock,
  frenchGcseU4fMock,
  frenchGcseU4hMock,
  gaeilgeGcseP1Mock,
  germanGcseU3fMock,
  germanGcseU3hMock,
  germanGcseU4fMock,
  irishGcseU3fMock,
  irishGcseU3hMock,
  irishGcseU4fMock,
  spanishGcseU3fMock,
  spanishGcseU3hMock,
  spanishGcseU4fMock,
  spanishGcseU4hMock,
  frenchA22Mock,
  frenchA23Mock,
  frenchAs2Mock,
  germanA22Mock,
  germanA23Mock,
  germanAs2Mock,
  irishA22Mock,
  irishA23Mock,
  irishAs2Mock,
  spanishA22Mock,
  spanishA23Mock,
  spanishAs2Mock,
  historyAs1O1Mock,
  historyAs1O2Mock,
  historyAs1O3Mock,
  historyAs1O4Mock,
  historyAs1O5Mock,
  historyAs2O1Mock,
  historyAs2O2Mock,
  historyAs2O3Mock,
  historyAs2O4Mock,
  historyAs2O5Mock,
  historyAs2O6Mock,
  historyA21O1Mock,
  historyA21O2Mock,
  historyA21O3Mock,
  historyA21O4Mock,
  historyA21O5Mock,
  historyA22O1Mock,
  historyA22O2Mock,
  historyA22O3Mock,
  historyA22O4Mock,
  historyGcseGer20Mock,
  historyGcseGer65Mock,
  historyGcseUsa20Mock,
  historyGcseUsa65Mock,
  historyGcseU2Mock,
  religiousStudiesAs2Mock,
  religiousStudiesAs3Mock,
  religiousStudiesAs4Mock,
  religiousStudiesAs5Mock,
  religiousStudiesAs6Mock,
  religiousStudiesAs7Mock,
  religiousStudiesAs8Mock,
  religiousStudiesA21Mock,
  religiousStudiesA22Mock,
  religiousStudiesA23Mock,
  religiousStudiesA24Mock,
  religiousStudiesA25Mock,
  religiousStudiesA26Mock,
  religiousStudiesA27Mock,
  religiousStudiesA28Mock,
  religiousStudiesGcseU1Mock,
  religiousStudiesGcseU2aMock,
  religiousStudiesGcseU2bMock,
  religiousStudiesGcseU3Mock,
  religiousStudiesGcseU4Mock,
  religiousStudiesGcseU5Mock,
  religiousStudiesGcseU6Mock,
  religiousStudiesGcseU7Mock,
  religiousStudiesGcseU8Mock,
  religiousStudiesGcseU9Mock,
  healthAs3Mock,
  healthAs5Mock,
  healthAs7Mock,
  healthA23Mock,
  healthA26Mock,
  healthA27Mock,
  llwU1Mock,
  llwU2Mock,
  llwU3Mock,
  peGcseC1Mock,
  peGcseC2Mock,
  nutritionAs1Mock,
  nutritionA21Mock,
  sportsScienceA22Mock,
  pbsAs3Mock,
  pbsA21Mock,
  pbsA22Mock,
  businessCommunicationSystemsGcseU1,
  ssdAs2,
  artAndDesignA2,
  musicA2,
  movingImageArtsA2,
  technologyAs1p2MechanicalMock,
  technologyAs1p2ProductMock,
  technologyA21ElectronicMock,
  technologyA21ProductMock,
] as unknown as Sample[];

export function samplesFor(subject: string, unit: string) {
  return SAMPLES.filter((s) => s.subject === subject && s.unit === unit);
}

export function sampleFor(subject: string, unit: string) {
  return samplesFor(subject, unit).at(0);
}
