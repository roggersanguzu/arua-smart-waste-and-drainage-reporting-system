import { PublicInformationPage } from "@/components/public-information-page";

export default function PrivacyPage() {
  return <PublicInformationPage eyebrow="Public information" title="Privacy and data use" intro="Arua Smart City collects only the information needed to verify sanitation reports, coordinate a response and provide secure progress updates." sections={[
    { title: "Information we receive", text: "Reports may include a description, map location, photograph and optional contact details. Account holders also provide the basic information needed to secure and manage their account." },
    { title: "How information is used", text: "Authorised City and Division staff use report information to verify risk, assign field teams, document action and measure service performance. Contact details are not displayed in public tracking views." },
    { title: "Storage and access", text: "Configured deployments store structured records in MongoDB and uploaded images in Cloudinary. Role based access, signed sessions and audit events protect administrative actions." },
    { title: "Your choices", text: "Residents can report without creating an account and may omit optional contact fields. A tracking code allows progress checks without publishing personal information." },
  ]}/>;
}
