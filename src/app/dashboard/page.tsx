import AppNav from "@/components/AppNav";
import DashboardContent from "@/components/DashboardContent";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <DashboardContent />
    </div>
  );
}
