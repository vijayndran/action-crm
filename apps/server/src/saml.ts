import { InMemoryCacheProvider, SAML, ValidateInResponseTo } from "@node-saml/node-saml";

/** SAML 2.0 SP configuration from env. Signature verification is enforced
 * whenever SAML_IDP_CERT is set; SAML_ALLOW_UNSIGNED=true is a dev/test
 * escape hatch only. The placeholder below is a throwaway self-signed cert
 * used only so the library can parse config in unsigned dev mode — it is
 * never trusted for verification (wantAssertionsSigned=false then). */
const DEV_UNSIGNED_PLACEHOLDER_CERT = [
  "-----BEGIN CERTIFICATE-----",
  "MIIDJTCCAg2gAwIBAgIUb4InOjT0AfndpK1D/smoGd0wv+QwDQYJKoZIhvcNAQEL",
  "BQAwIjEgMB4GA1UEAwwXYWN0aW9uLWNybS1kZXYtdW5zaWduZWQwHhcNMjYxMjI0",
  "MDQxMDI0WhcNMzYxMjIxMDQxMDI0WjAiMSAwHgYDVQQDDBdhY3Rpb24tY3JtLWRl",
  "di11bnNpZ25lZDCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBALPe5NmF",
  "OYR+XXyVgUEypR6U7ZpdWUmAIkoReQp++vIO2ZoDWf2aqc/HKimCGMt8kn/9Fuwo",
  "GVKDrENzwNxHBWNsvZYvyBTayaHYWzf52Ve2v/1rI+rej8aRnbdMP+n2sCGhSLMD",
  "1A4fKt6CporB1ZRkNnR1oImvXyEHWS8m4pCsxt+QVDDldl1RhJz+LW+tkVtRruLm",
  "036agbDCOlHrHX5VXsVxmhqgJnSZYTJG5B+k6BXIBmB2cVNtnPaKEgZFaxpIbU7i",
  "50gSOpwMrWyJk9W0n6Q700JG1GbbtE2Wbt1i0GMV+NLhhuhCOxTWOMSE011RkrlY",
  "+VuM4f3NlUXddesCAwEAAaNTMFEwHQYDVR0OBBYEFFyVkKFZ0Deu41n4ct9F3O+v",
  "Bok4MB8GA1UdIwQYMBaAFFyVkKFZ0Deu41n4ct9F3O+vBok4MA8GA1UdEwEB/wQF",
  "MAMBAf8wDQYJKoZIhvcNAQELBQADggEBAFlFeNpDOz+kk68bc/4+mEfAJEajOLId",
  "CMZZlqn+rs8e6ZNUID1qhM4DVx0FpEdyzNr8VdJ/HLLRohvJhpjxlXwhlRFx+6mN",
  "APAWc2rvK9Zctaeoqf9TAaODHiIBWAXlBdyr/NjTUp6F4T9ChEzskZ8cEotDS6DF",
  "vZAH7g3Bwwm0IBzuksh78LFKnFqzid832yhJy+thGDaFmT2chX1iEvPQS2rWeNOB",
  "E8Mu3yjpjB1WlCrblYpEdFOTpKaZm0uuuncFyscGA6/AlROcObeWbBkfCnyYMriI",
  "Jls+KHCKmzFRICp63pUtatglQWBaEO7ShYXVog3X2wwGcR5bXRdun3A=",
  "-----END CERTIFICATE-----",
].join("\n");

export interface SamlResolvedConfig {
  entryPoint: string;
  issuer: string;
  callbackUrl: string;
  idpCert: string;
  allowUnsigned: boolean;
}

export function samlConfigFromEnv(baseUrl: string): SamlResolvedConfig | null {
  const entryPoint = (process.env.SAML_IDP_SSO_URL ?? "").trim();
  if (!entryPoint) return null;
  const allowUnsigned = process.env.SAML_ALLOW_UNSIGNED === "true";
  const rawCert = (process.env.SAML_IDP_CERT ?? "").trim();
  if (!rawCert && !allowUnsigned) return null;
  const idpCert = rawCert
    ? rawCert.includes("\\n")
      ? rawCert.replace(/\\n/g, "\n")
      : rawCert
    : DEV_UNSIGNED_PLACEHOLDER_CERT;
  return {
    entryPoint,
    issuer: (process.env.SAML_SP_ENTITY_ID ?? "action-crm").trim() || "action-crm",
    callbackUrl:
      (process.env.SAML_ACS_URL ?? "").trim() || `${baseUrl}/api/v1/auth/saml/acs`,
    idpCert,
    allowUnsigned,
  };
}

let sharedCache: InMemoryCacheProvider | null = null;

export function buildSamlClient(config: SamlResolvedConfig): SAML {
  if (!sharedCache) sharedCache = new InMemoryCacheProvider();
  return new SAML({
    entryPoint: config.entryPoint,
    issuer: config.issuer,
    callbackUrl: config.callbackUrl,
    // IdP signing cert (PEM body or full PEM). Only consulted when the
    // assertion/response carries a signature to verify.
    idpCert: config.idpCert,
    wantAssertionsSigned: !config.allowUnsigned,
    wantAuthnResponseSigned: false,
    acceptedClockSkewMs: 5 * 60 * 1000,
    disableRequestedAuthnContext: true,
    validateInResponseTo: ValidateInResponseTo.always,
    cacheProvider: sharedCache,
  });
}
