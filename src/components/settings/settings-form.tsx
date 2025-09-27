"use client"

import React from 'react'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Button } from '../ui/button'
import { Switch } from '../ui/switch'
import { useToast } from '@/hooks/use-toast'

export default function SettingsForm() {
    const { user, updateUser } = useAuth()
    const { toast } = useToast()
    
    // As user is guaranteed by AppShell, we can assert it's not null.
    // For robust production code, you might add another check.
    const [name, setName] = React.useState(user!.name)
    const [bio, setBio] = React.useState(user!.bio)
    const [enableAiFilter, setEnableAiFilter] = React.useState(user!.settings.enableAiFilter)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const updatedUser = {
            ...user!,
            name,
            bio,
            settings: {
                ...user!.settings,
                enableAiFilter
            }
        }
        updateUser(updatedUser)
        toast({
            title: "Settings saved",
            description: "Your profile information has been updated.",
        })
    }
    
    if (!user) return null

    return (
        <form onSubmit={handleSubmit}>
            <div className="space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Profile Information</CardTitle>
                        <CardDescription>Update your public profile details.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="bio">Bio</Label>
                            <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={4} />
                        </div>
                    </CardContent>
                </Card>

                {user.role === 'admin' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Admin Settings</CardTitle>
                            <CardDescription>Manage administrator-specific features.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between rounded-lg border p-4">
                                <div>
                                    <Label htmlFor="ai-filter">Enable Smart Content Filter</Label>
                                    <p className="text-sm text-muted-foreground">
                                        Use AI to check content compliance before posting.
                                    </p>
                                </div>
                                <Switch
                                    id="ai-filter"
                                    checked={enableAiFilter}
                                    onCheckedChange={setEnableAiFilter}
                                />
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="flex justify-end">
                    <Button type="submit">Save Changes</Button>
                </div>
            </div>
        </form>
    )
}
