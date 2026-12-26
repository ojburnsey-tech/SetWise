import { supportEmail } from "@/lib/site";

export const LEGAL_VERSION = "2026-12-23";
export const LEGAL_VERSION_LABEL = "23 December 2026";

const value = (name: string) => process.env[name]?.trim() || null;

export function legalIdentity() {
  return {
    name: value("LEGAL_NAME"),
    address: value("LEGAL_ADDRESS"),
    phone: value("LEGAL_PHONE"),
    companyNumber: value("LEGAL_COMPANY_NUMBER"),
    vatNumber: value("LEGAL_VAT_NUMBER"),
    icoNumber: value("LEGAL_ICO_NUMBER"),
    databaseHost: value("LEGAL_DATABASE_HOST"),
    databaseRegion: value("LEGAL_DATABASE_REGION"),
    email: supportEmail(),
  };
}

export type LegalIdentity = ReturnType<typeof legalIdentity>;

export function legalReady(id = legalIdentity()) {
  return Boolean(id.name && id.address && id.phone && id.icoNumber && id.databaseHost && id.databaseRegion && id.email);
}

export function whoWeAre(id: LegalIdentity) {
  const name = id.name ?? "[legal name]";
  const status = id.companyNumber ? `${name}, a company registered in Northern Ireland under number ${id.companyNumber}, trading as SetAndMark` : `${name}, trading as SetAndMark`;
  const vat = id.vatNumber ? ` Our VAT number is ${id.vatNumber}.` : "";
  return `SetAndMark is run by ${status}. Our address, including for legal notices, is ${id.address ?? "[address]"}.${vat}`;
}

export function contactLine(id: LegalIdentity) {
  return `Email ${id.email ?? "[email address]"} or phone ${id.phone ?? "[phone number]"}.`;
}
