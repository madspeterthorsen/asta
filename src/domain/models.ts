export type AgeGroup = "puppy" | "young" | "adult" | "senior" | "unknown";
export type Household = "children" | "dogs" | "cats" | "no_garden";
export interface DogProfile {
  id: string;
  name: string;
  birthDate: string;
  estimatedMonths: number | null;
  ageReferenceDate: string;
  breed: string;
  sex: "female" | "male" | "unknown";
  background: string;
  alreadyHome: boolean;
  arrivalDate: string;
  expectedArrivalDate: string;
  household: Household[];
}
export interface ContentItem {
  id: string;
  kind: "article" | "exercise";
  title: string;
  tags: string[];
  audience: AgeGroup[];
  minutes: number;
  purpose: string;
  place: string;
  equipment: string;
  body: string[];
  steps: string[];
  editorialStatus: "draft";
}
export interface Chapter {
  id: string;
  title: string;
  items: string[];
}
export interface Course {
  id: string;
  title: string;
  description: string;
  chapters: Chapter[];
}
export interface ActivityEvent {
  dogId: string;
  contentId: string;
  timestamp: string;
  localDate: string;
}
export interface AppState {
  version: 1;
  dog: DogProfile;
  onboarding: { step: number; completed: boolean; family: boolean };
  preferences: {
    topics: string[];
    familyDismissed: boolean;
    reminders: boolean;
    notificationPermission: "not_requested" | "granted" | "denied";
    marketing: boolean;
  };
  progress: {
    dogId: string;
    completed: string[];
    current: { id: string; step: number } | null;
    selectedCourse: string;
    ratings: Record<string, string>;
    latestFeedback?: {
      contentId: string;
      rating: string;
      localDate: string;
    } | null;
  };
  activity: ActivityEvent[];
  membership: { kind: "none" | "development_demo" };
}
