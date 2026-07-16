import { PublicInformationPage } from "@/components/public-information-page";
import { AccessibilityPreferences } from "@/components/accessibility-preferences";

export default function AccessibilityPage() {
  return <PublicInformationPage eyebrow="Inclusive public service" title="Accessibility statement" intro="The reporting service is designed for residents using different devices, input methods and visual preferences." sections={[
    { title: "Display preferences", text: "Light, dark and system themes are available throughout the platform. Residents can also increase interface text and reduce nonessential motion." },
    { title: "Keyboard and screen support", text: "Interactive controls use visible focus states, descriptive labels and logical reading order. Core reporting and tracking actions are available without pointer only interaction." },
    { title: "Mobile access", text: "Forms, navigation, dashboards and dialogs adapt to small screens and touch input. Controls retain practical touch targets without taking unnecessary space." },
    { title: "Language inclusion", text: "English is currently the operational language. Small, verified Lugbara greetings are introduced with English meaning while broader translated content is prepared and reviewed." },
  ]}><AccessibilityPreferences/></PublicInformationPage>;
}
