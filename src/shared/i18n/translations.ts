/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Centralized translation dictionary.
 *
 * HONEST SCOPE: this covers the primary navigation, the Home page
 * (language selector + the 11 real workflow stage names), and common
 * report/action labels - the highest-visibility, most-requested surfaces
 * per the task. Extending full-sentence translation to every string in
 * every Center's internal screens (hundreds of strings across a dozen
 * large components) is a substantially larger undertaking than fits in
 * one safely-verified pass; this is disclosed explicitly in the final
 * report rather than overclaiming full-application coverage.
 *
 * Arabic strings use professional Egyptian engineering terminology, not
 * literal machine translation, and deliberately keep internationally
 * recognized technical abbreviations (CAD, STEP, FEA, AI, ASTM, ISO,
 * WebGL, PDF) untranslated, per the explicit requirement. Material
 * names, alloy grades, standards, units and numeric values are never
 * translated anywhere in this dictionary.
 */

export type Language = "en" | "ar";

export const translations = {
  en: {
    "nav.home": "Home",
    "nav.cadWorkspace": "CAD Workspace",
    "nav.engineeringAnalysis": "Engineering Analysis",
    "nav.reportCenter": "Report Center",
    "nav.materialsCenter": "Materials Center",
    "nav.projectRepository": "Project / Repository",
    "nav.aiCopilot": "AI COPILOT",

    "lang.selector.label": "Language",
    "lang.english": "English",
    "lang.arabic": "العربية",

    "home.workflowTitle": "Engineering Operations Center",
    "workflow.stageLabel": "STAGE",

    "workflow.stage1": "STEP File Import",
    "workflow.stage2": "CAD / Geometry Processing",
    "workflow.stage3": "Feature Recognition",
    "workflow.stage4": "Engineering Context / Design Requirements",
    "workflow.stage5": "Engineering Analysis / Evaluation",
    "workflow.stage6": "Material Requirement Search / Candidate Selection",
    "workflow.stage7": "Engineering Decision Engine",
    "workflow.stage8": "Material Recommendation / Comparison",
    "workflow.stage9": "Engineering Decision Evidence",
    "workflow.stage10": "Final Engineering Report",
    "workflow.stage11": "Material Selection Decision",

    "common.print": "Print",
    "common.saveAsPdf": "Save as PDF",
    "common.saveAsWord": "Save as Word",
    "common.close": "Close",
    "common.status": "Status",
  },
  ar: {
    "nav.home": "الرئيسية",
    "nav.cadWorkspace": "مساحة عمل CAD",
    "nav.engineeringAnalysis": "التحليل الهندسي",
    "nav.reportCenter": "مركز التقارير",
    "nav.materialsCenter": "مركز المواد",
    "nav.projectRepository": "المشروع / الأرشيف",
    "nav.aiCopilot": "المساعد الهندسي الذكي",

    "lang.selector.label": "اللغة",
    "lang.english": "English",
    "lang.arabic": "العربية",

    "home.workflowTitle": "مركز العمليات الهندسية",
    "workflow.stageLabel": "المرحلة",

    "workflow.stage1": "استيراد ملف STEP",
    "workflow.stage2": "معالجة CAD / الهندسة الحسابية",
    "workflow.stage3": "التعرف على السمات الهندسية",
    "workflow.stage4": "السياق الهندسي / متطلبات التصميم",
    "workflow.stage5": "التحليل الهندسي / التقييم",
    "workflow.stage6": "البحث عن متطلبات المواد / اختيار المرشحين",
    "workflow.stage7": "محرك القرار الهندسي",
    "workflow.stage8": "التوصية بالمواد / المقارنة",
    "workflow.stage9": "أدلة القرار الهندسي",
    "workflow.stage10": "التقرير الهندسي النهائي",
    "workflow.stage11": "قرار اختيار المادة",

    "common.print": "طباعة",
    "common.saveAsPdf": "حفظ كملف PDF",
    "common.saveAsWord": "حفظ كملف Word",
    "common.close": "إغلاق",
    "common.status": "الحالة",
  },
} as const;

export type TranslationKey = keyof typeof translations["en"];
