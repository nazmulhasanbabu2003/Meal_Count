"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "@/stores/auth.store";
import { useMonthStore } from "@/stores/month.store";
import { authService } from "@/services/auth.service";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Loader2, Check, Camera, ZoomIn, ZoomOut } from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef, useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import { MONTH_NAMES } from "@/lib/constants";
import { getErrorMessage, cn } from "@/lib/utils";
import { useThemeStore } from "@/stores/theme.store";
import { themePresets } from "@/lib/themes";

const avatarSrc = (url: string) => url.startsWith('data:') || url.startsWith('http') ? url : url;

async function getCroppedImg(imageSrc: string, pixelCrop: Area): Promise<File> {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve) => {
    image.onload = resolve;
  });

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    256,
    256,
  );

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve(new File([blob!], "avatar.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.9,
    );
  });
}

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional(),
});

const messSchema = z.object({
  messName: z
    .string()
    .min(1, "Mess name is required")
    .regex(
      /^[a-z]+(?:-[a-z]+)*$/,
      "Only lowercase letters and single hyphens (e.g. green-house)",
    ),
});

type MessForm = z.infer<typeof messSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(6, "New password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const { activeMonth, setActiveMonth } = useMonthStore();
  const { colorTheme, setColorTheme } = useThemeStore();
  const queryClient = useQueryClient();
  const router = useRouter();
  const isAdmin = user?.role === "admin";

  const messForm = useForm<MessForm>({
    resolver: zodResolver(messSchema),
    defaultValues: { messName: user?.messName ?? "" },
  });

  const updateMess = useMutation({
    mutationFn: (name: string) => authService.updateMessName(name),
    onSuccess: ({ messName }) => {
      if (user) setUser({ ...user, messName });
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success("Mess name updated");
      // The mess name is the URL segment, so move to the new path.
      router.replace(`/${messName}/settings`);
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to update mess name"));
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
    },
  });

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const changePassword = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      authService.changePassword(data),
    onSuccess: () => {
      passwordForm.reset();
      toast.success("Password changed successfully");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to change password"));
    },
  });

  const updateProfile = useMutation({
    mutationFn: (data: ProfileForm) => authService.updateProfile(data),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success("Profile updated");
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [cropImage, setCropImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const onCropComplete = useCallback((_: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const uploadAvatar = useMutation({
    mutationFn: (file: File) => authService.uploadAvatar(file),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success("Avatar updated");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Failed to upload avatar"));
    },
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setCropImage(reader.result as string);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
      };
      reader.readAsDataURL(file);
    }
    // Reset so same file can be re-selected
    e.target.value = "";
  };

  const handleCropSave = async () => {
    if (!cropImage || !croppedAreaPixels) return;
    const croppedFile = await getCroppedImg(cropImage, croppedAreaPixels);
    uploadAvatar.mutate(croppedFile);
    setCropImage(null);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      {/* Avatar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Avatar</CardTitle>
          <CardDescription>Upload a profile picture</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-6">
          <div className="relative group">
            <Avatar className="size-36!">
              {user?.avatar_url && (
                <AvatarImage
                  src={avatarSrc(user.avatar_url)}
                  alt={user.name}
                />
              )}
              <AvatarFallback className="text-3xl">
                {user?.name?.charAt(0).toUpperCase() ?? "U"}
              </AvatarFallback>
            </Avatar>
            <button
              onClick={() => avatarInputRef.current?.click()}
              disabled={uploadAvatar.isPending}
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              {uploadAvatar.isPending ? (
                <Loader2 className="h-6 w-6 animate-spin text-white" />
              ) : (
                <Camera className="h-6 w-6 text-white" />
              )}
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>
          <div>
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-muted-foreground">
              Click the avatar to upload a new photo
            </p>
            <p className="text-xs text-muted-foreground">
              Max 5MB. JPG, PNG, or WebP.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Crop Dialog */}
      <Dialog
        open={!!cropImage}
        onOpenChange={(open) => {
          if (!open) setCropImage(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Crop Avatar</DialogTitle>
          </DialogHeader>
          <div className="relative h-64 w-full overflow-hidden rounded-lg bg-black">
            {cropImage && (
              <Cropper
                image={cropImage}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            )}
          </div>
          <div className="flex items-center gap-3 px-1">
            <ZoomOut className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <ZoomIn className="h-4 w-4 shrink-0 text-muted-foreground" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCropImage(null)}>
              Cancel
            </Button>
            <Button onClick={handleCropSave} disabled={uploadAvatar.isPending}>
              {uploadAvatar.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Customize how MessManager looks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Theme</p>
              <p className="text-sm text-muted-foreground">
                Switch between light and dark theme
              </p>
            </div>
            <ThemeToggle />
          </div>
          <Separator className="my-4" />
          <div>
            <p className="text-sm font-medium">Accent Color</p>
            <p className="mb-3 text-sm text-muted-foreground">
              Choose your preferred accent color
            </p>
            <div className="flex flex-wrap gap-2">
              {themePresets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => setColorTheme(preset.name)}
                  className={cn(
                    "relative flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all",
                    colorTheme === preset.name
                      ? "border-foreground scale-110"
                      : "border-transparent hover:scale-105",
                  )}
                  title={preset.label}
                >
                  <span
                    className="h-6 w-6 rounded-full"
                    style={{ backgroundColor: preset.color }}
                  />
                  {colorTheme === preset.name && (
                    <Check className="absolute h-3.5 w-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mess (admin only) */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Mess</CardTitle>
            <CardDescription>
              Rename your mess. This also changes its web address.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={messForm.handleSubmit((data) =>
                updateMess.mutate(data.messName),
              )}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="messName">Mess Name</Label>
                <Input
                  id="messName"
                  placeholder="green-house"
                  {...messForm.register("messName")}
                />
                {messForm.formState.errors.messName ? (
                  <p className="text-xs text-destructive">
                    {messForm.formState.errors.messName.message}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Lowercase letters and single hyphens only. Shown in the app as
                    a name (e.g. &quot;green-house&quot; → GreenHouse).
                  </p>
                )}
              </div>
              <Button type="submit" disabled={updateMess.isPending}>
                {updateMess.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save Mess Name
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
          <CardDescription>Update your personal information</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((data) => updateProfile.mutate(data))}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={user?.email || ""}
                disabled
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...register("name")} />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...register("phone")} placeholder="+880..." />
            </div>
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Change Password</CardTitle>
          <CardDescription>Update your account password</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={passwordForm.handleSubmit((data) =>
              changePassword.mutate({
                currentPassword: data.currentPassword,
                newPassword: data.newPassword,
              }),
            )}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input
                id="currentPassword"
                type="password"
                {...passwordForm.register("currentPassword")}
              />
              {passwordForm.formState.errors.currentPassword && (
                <p className="text-xs text-destructive">
                  {passwordForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                {...passwordForm.register("newPassword")}
              />
              {passwordForm.formState.errors.newPassword && (
                <p className="text-xs text-destructive">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                {...passwordForm.register("confirmPassword")}
              />
              {passwordForm.formState.errors.confirmPassword && (
                <p className="text-xs text-destructive">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
            <Button type="submit" disabled={changePassword.isPending}>
              {changePassword.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Change Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Active Month */}
      {activeMonth && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active Month</CardTitle>
            <CardDescription>
              {MONTH_NAMES[activeMonth.month - 1]} {activeMonth.year}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => setActiveMonth(null)}>
              Switch Month
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
