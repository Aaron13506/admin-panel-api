export interface Translation {
  text1?: string;
  type1?: string;
  textx?: string;
  typex?: string;
  text2?: string;
  type2?: string;
}

export interface TranslationsByLang {
  [key: string]: Translation;
}
