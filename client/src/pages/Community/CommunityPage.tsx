import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, ImagePlus, Send } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const contributionSchema = z.object({
  type: z.enum(['dish', 'recipe', 'regional-info']),
  dishName: z.string().min(2, 'Please enter a dish name'),
  region: z.string().min(2, 'Please specify the region'),
  cuisine: z.string().min(2, 'Please enter the cuisine'),
  description: z.string().min(15, 'Add a brief description (at least 15 characters)'),
  ingredients: z.string().min(5, 'List at least a couple of key ingredients'),
  preparationInfo: z.string().min(10, 'Add concise preparation notes'),
  foodStory: z.string().optional(),
  contributorName: z.string().min(2, 'Your name is required'),
  contributorEmail: z.string().email('Enter a valid email address'),
});

type ContributionFormValues = z.infer<typeof contributionSchema>;

export function CommunityPage() {
  const { addSubmission, submissions, preferences } = useAppState();
  const [photoPreview, setPhotoPreview] = useState<string>('/images/foods/masala-dosa.jpg');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContributionFormValues>({
    resolver: zodResolver(contributionSchema),
    defaultValues: {
      type: 'dish',
      contributorName: preferences.name,
      contributorEmail: preferences.email,
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (data: ContributionFormValues) => {
    const created = addSubmission({
      type: data.type,
      dishName: data.dishName,
      region: data.region,
      cuisine: data.cuisine,
      description: data.description,
      ingredients: data.ingredients,
      preparationInfo: data.preparationInfo,
      foodStory: data.foodStory ?? '',
      imageUrl: photoPreview,
      contributorName: data.contributorName,
      contributorEmail: data.contributorEmail,
    });
    setSubmittedId(created.id);
    reset({
      type: 'dish',
      contributorName: preferences.name,
      contributorEmail: preferences.email,
    });
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B2A27]">
          Contribute regional food knowledge
        </h1>
        <p className="text-sm text-[#6B675E] mt-1">
          Share a lesser-known dish, family recipe, or regional note for review.
        </p>
      </div>

      {submittedId && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#1F4D3A]/30 bg-[#E8F0EC] p-4 text-sm text-[#1F4D3A]">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Thank you! Your contribution was submitted for review.</p>
            <p className="text-xs mt-0.5">Reference ID: {submittedId}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-8 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-5 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { value: 'dish', label: 'New dish' },
              { value: 'recipe', label: 'Recipe' },
              { value: 'regional-info', label: 'Regional info' },
            ].map((opt) => (
              <label
                key={opt.value}
                className="flex items-center gap-2 rounded-xl border border-[#DED5C2] bg-[#F6F1E7] px-3 py-2.5 text-sm font-medium cursor-pointer"
              >
                <input type="radio" value={opt.value} {...register('type')} className="accent-[#1F4D3A]" />
                {opt.label}
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label="Dish name" error={errors.dishName?.message}>
              <Input {...register('dishName')} placeholder="e.g., Elaneer Payasam" />
            </Field>
            <Field label="Region" error={errors.region?.message}>
              <Input {...register('region')} placeholder="e.g., Thrissur, Kerala" />
            </Field>
          </div>

          <Field label="Cuisine" error={errors.cuisine?.message}>
            <Input {...register('cuisine')} placeholder="e.g., Kerala" />
          </Field>

          <Field label="Short description" error={errors.description?.message}>
            <Textarea {...register('description')} placeholder="Describe taste, texture, and when it is eaten..." />
          </Field>

          <Field label="Key ingredients" error={errors.ingredients?.message}>
            <Input {...register('ingredients')} placeholder="Tender coconut, coconut milk, cardamom, cashews..." />
          </Field>

          <Field label="Preparation information" error={errors.preparationInfo?.message}>
            <Textarea {...register('preparationInfo')} placeholder="Key steps or technique notes..." />
          </Field>

          <Field label="Food story / origin notes (optional)" error={errors.foodStory?.message}>
            <Textarea {...register('foodStory')} placeholder="Share regional context cautiously..." className="min-h-[76px]" />
          </Field>

          <div className="space-y-2">
            <span className="text-xs font-medium text-[#6B675E]">Dish photograph</span>
            <label className="flex items-center gap-3 rounded-xl border border-dashed border-[#C9BFA8] bg-[#F6F1E7] p-3 cursor-pointer hover:border-[#1F4D3A]">
              <img src={photoPreview} alt="Upload preview" className="h-14 w-18 rounded-lg object-cover shrink-0" />
              <div className="text-xs text-[#6B675E]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#1F4D3A]">
                  <ImagePlus className="h-4 w-4" />
                  Choose a photo from your device
                </span>
                <p className="mt-0.5">Supported formats: JPG, PNG, WebP.</p>
              </div>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#EFE9DC]">
            <Field label="Your name" error={errors.contributorName?.message}>
              <Input {...register('contributorName')} />
            </Field>
            <Field label="Your email" error={errors.contributorEmail?.message}>
              <Input type="email" {...register('contributorEmail')} />
            </Field>
          </div>

          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
            <Send className="h-4 w-4" />
            Submit contribution
          </Button>
        </form>

        {/* Recent submissions list */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#DED5C2] bg-[#FFFDF8] p-4 space-y-3">
          <h2 className="font-serif text-lg font-semibold text-[#2B2A27]">Recent submissions</h2>
          <div className="space-y-2.5">
            {submissions.slice(0, 5).map((sub) => (
              <div key={sub.id} className="rounded-xl border border-[#EFE9DC] bg-[#F6F1E7]/70 p-3 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#2B2A27]">{sub.dishName}</p>
                  <Badge
                    variant={
                      sub.status === 'approved'
                        ? 'veg'
                        : sub.status === 'rejected'
                          ? 'nonveg'
                          : 'warning'
                    }
                    className="capitalize shrink-0"
                  >
                    {sub.status.replace('-', ' ')}
                  </Badge>
                </div>
                <p className="text-xs text-[#6B675E]">{sub.region} · by {sub.contributorName}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1 text-xs font-medium text-[#6B675E]">
      <span>{label}</span>
      {children}
      {error && <span className="text-[11px] text-[#9E2F2F]">{error}</span>}
    </label>
  );
}
