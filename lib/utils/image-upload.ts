/**
 * Converts staged File objects to base64 data URLs for safe, RLS-bypass server upload to Supabase Storage bucket `customer`.
 */
export async function uploadStagedCustomerImages(
  companySlug: string,
  customerId: string | undefined,
  files: File[]
): Promise<string[]> {
  if (!files || files.length === 0) return [];

  const dataUrls: string[] = [];

  for (const file of files) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });

    dataUrls.push(dataUrl);
  }

  return dataUrls;
}
