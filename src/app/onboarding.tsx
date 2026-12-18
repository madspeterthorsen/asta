import { Redirect } from "expo-router";
// Both entry points now open the same profile and onboarding as the home screen.
export default function Entry() {
  return <Redirect href="/" />;
}
