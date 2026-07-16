import { PublicInformationPage } from "@/components/public-information-page";

export default function TermsPage() {
  return <PublicInformationPage eyebrow="Service terms" title="Terms of service" intro="This platform supports lawful public sanitation reporting and accountable City operations across Arua Central and Ayivu Division." sections={[
    { title: "Responsible reporting", text: "Submit accurate information about genuine waste, drainage or flooding concerns. Do not upload unlawful, misleading or unrelated material." },
    { title: "Emergency situations", text: "Digital reporting helps coordinate municipal response but does not replace emergency services. If there is immediate danger to life, contact the relevant emergency authority as well." },
    { title: "Tracking and timelines", text: "Each accepted report receives a tracking code and service priority. Response targets guide operations, but access, weather, evidence and field safety may affect completion time." },
    { title: "Administrative access", text: "Staff accounts are personal. Users must protect their passwords and may only access information allowed by their assigned role and division responsibility." },
  ]}/>;
}
