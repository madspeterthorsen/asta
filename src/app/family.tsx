import { UiVariantProvider } from "../components/ui";
import { Page, Back, Title, T, Card } from "../components/ui";
export default function Family() {
  return (
    <UiVariantProvider variant="warm">
      <FamilyContent />
    </UiVariantProvider>
  );
}
function FamilyContent() {
  return (
    <Page>
      <Back />
      <Title>Fælles om hverdagen.</Title>
      <T>
        Aftal få, enkle signaler og brug de samme ord. Del opgaverne, og giv
        hinanden plads til at finde rytmen med hunden.
      </T>
      <Card>
        <T>
          Lad alle kende hundens hvilested og respektere pauserne. Et lille
          fælles mål er lettere at holde fast i end mange nye regler.
        </T>
      </Card>
      <T>
        Familieadgang med invitationer og fælles fremgang kommer senere. Denne
        demo gemmer kun data på din egen enhed.
      </T>
    </Page>
  );
}
