import { SchedulingWorkbench } from '@/components/scheduling-workbench';

export const metadata = {
  robots: { index: false, follow: true },
};

export default function EmbedSchedulerPage() {
  return (
    <main className="p-3 bg-background min-h-screen">
      <SchedulingWorkbench purpose="embed" compact />
      <p className="text-center text-xs text-muted-foreground mt-4 pb-2">
        <a
          href="https://timepilots.netlify.app/tools/meeting-time-calculator"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-foreground transition-colors"
        >
          Powered by TimePilot scheduling
        </a>
      </p>
    </main>
  );
}
