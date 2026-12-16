export type Brand = {
  name: string;
  /** Lowercase names without hyphens: "novaposhta" also covers "nova-poshta". */
  tokens: string[];
  /** Registrable domains known to belong to the brand. */
  domains: string[];
  /**
   * The token is also an ordinary word or a common abbreviation ("apple", "ing"), so it only
   * counts as a whole word next to something else suspicious.
   */
  commonWord?: boolean;
  /** The token is distinctive but short, so it only counts as a whole word. */
  wholeWord?: boolean;
  /** The brand runs many country sites, so the bare name under a country TLD is expected. */
  countryDomains?: boolean;
  /** Companies often name a subdomain after this service, as in github.example.com. */
  integrates?: boolean;
};
