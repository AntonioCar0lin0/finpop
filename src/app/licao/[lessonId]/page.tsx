import { LessonPlayer } from "@/components/lesson/LessonPlayer";

export const metadata = { title: "Lição · FinPop" };

export default function LessonPage({ params }: { params: { lessonId: string } }) {
  return <LessonPlayer lessonId={params.lessonId} />;
}
