'use client';
import { AppShell } from "@/components/layout/app-shell";
import SettingsForm from "@/components/settings/settings-form";

export default function SettingsPage() {
    return (
        <AppShell>
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold font-headline mb-6">Settings</h1>
                <SettingsForm />
            </div>
        </AppShell>
    );
}
