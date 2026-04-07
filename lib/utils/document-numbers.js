import { createClient } from "@/lib/supabase/server";

/**
 * Generate the next document number for a shop.
 * Calls the DB function generate_document_number().
 * type: 'order' | 'quotation' | 'invoice'
 */
export async function generateDocumentNumber(shopId, type) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("generate_document_number", {
    p_shop_id: shopId,
    p_type: type,
  });
  if (error) throw new Error(`Failed to generate ${type} number: ${error.message}`);
  return data;
}
