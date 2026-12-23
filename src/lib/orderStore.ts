import type {
  AtmosphereReview,
  OrderRecord,
  SatisfactionSurvey,
} from '../types/coffee';
import { isMissingTableError, supabase } from './supabase';

const STORAGE_ORDERS_KEY = 'baanmai_orders_cache_v1';
const STORAGE_SURVEYS_KEY = 'baanmai_surveys_cache_v1';
const STORAGE_REVIEWS_KEY = 'baanmai_reviews_cache_v1';

interface OrderRow {
  id: string;
  order_number: string;
  customer_email: string;
  customer_name: string;
  fulfillment_type: 'pickup' | 'delivery';
  delivery_address: string | null;
  delivery_phone: string | null;
  items: OrderRecord['items'];
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: OrderRecord['status'];
  payment_confirmed_at: string | null;
  order_confirmed_at: string | null;
  accepted_at: string | null;
  ready_at: string | null;
  received_at: string | null;
  survey_score: number | null;
  created_at: string;
  updated_at: string;
}

interface SurveyRow {
  id: string;
  order_id: string;
  order_number: string;
  customer_email: string;
  customer_name: string;
  score: number;
  comment: string;
  fulfillment_type: 'pickup' | 'delivery';
  created_at: string;
}

interface ReviewRow {
  id: string;
  author_name: string;
  author_role: string;
  visit_context: string;
  rating: number;
  comment: string;
  created_at: string;
}

export function mapOrderRow(row: OrderRow): OrderRecord {
  return {
    id: row.id,
    orderNumber: row.order_number,
    customerEmail: row.customer_email,
    customerName: row.customer_name,
    fulfillmentType: row.fulfillment_type,
    deliveryAddress: row.delivery_address || undefined,
    deliveryPhone: row.delivery_phone || undefined,
    items: Array.isArray(row.items) ? row.items : [],
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    totalAmount: Number(row.total_amount),
    status: row.status,
    paymentConfirmedAt: row.payment_confirmed_at || undefined,
    orderConfirmedAt: row.order_confirmed_at || undefined,
    acceptedAt: row.accepted_at || undefined,
    readyAt: row.ready_at || undefined,
    receivedAt: row.received_at || undefined,
    surveyScore: row.survey_score,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toOrderRow(order: OrderRecord): OrderRow {
  return {
    id: order.id,
    order_number: order.orderNumber,
    customer_email: order.customerEmail,
    customer_name: order.customerName,
    fulfillment_type: order.fulfillmentType,
    delivery_address: order.deliveryAddress || null,
    delivery_phone: order.deliveryPhone || null,
    items: order.items,
    subtotal: order.subtotal,
    delivery_fee: order.deliveryFee,
    total_amount: order.totalAmount,
    status: order.status,
    payment_confirmed_at: order.paymentConfirmedAt || null,
    order_confirmed_at: order.orderConfirmedAt || null,
    accepted_at: order.acceptedAt || null,
    ready_at: order.readyAt || null,
    received_at: order.receivedAt || null,
    survey_score:
      typeof order.surveyScore === 'number' ? order.surveyScore : null,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
  };
}

export function mapSurveyRow(row: SurveyRow): SatisfactionSurvey {
  return {
    id: row.id,
    orderId: row.order_id,
    orderNumber: row.order_number,
    customerEmail: row.customer_email,
    customerName: row.customer_name,
    score: Number(row.score),
    comment: row.comment || '',
    fulfillmentType: row.fulfillment_type,
    createdAt: row.created_at,
  };
}

function mapReviewRow(row: ReviewRow): AtmosphereReview {
  return {
    id: row.id,
    authorName: row.author_name,
    authorRole: row.author_role,
    visitContext: row.visit_context,
    rating: Number(row.rating),
    comment: row.comment,
    createdAt: row.created_at,
  };
}

export function readCachedOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
    return raw ? (JSON.parse(raw) as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveCachedOrders(orders: OrderRecord[]): void {
  try {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // ignore storage quota errors
  }
}

export function readCachedSurveys(): SatisfactionSurvey[] {
  try {
    const raw = localStorage.getItem(STORAGE_SURVEYS_KEY);
    return raw ? (JSON.parse(raw) as SatisfactionSurvey[]) : [];
  } catch {
    return [];
  }
}

export function saveCachedSurveys(surveys: SatisfactionSurvey[]): void {
  try {
    localStorage.setItem(STORAGE_SURVEYS_KEY, JSON.stringify(surveys));
  } catch {
    // ignore
  }
}

export function readCachedReviews(): AtmosphereReview[] {
  try {
    const raw = localStorage.getItem(STORAGE_REVIEWS_KEY);
    return raw ? (JSON.parse(raw) as AtmosphereReview[]) : [];
  } catch {
    return [];
  }
}

export function saveCachedReviews(reviews: AtmosphereReview[]): void {
  try {
    localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(reviews));
  } catch {
    // ignore
  }
}

export interface StoreLoadResult<T> {
  data: T[];
  needsSchemaSetup: boolean;
  source: 'supabase' | 'local';
}

export async function fetchOrders(): Promise<StoreLoadResult<OrderRecord>> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return {
      data: readCachedOrders(),
      needsSchemaSetup: isMissingTableError(error),
      source: 'local',
    };
  }

  const mapped = (data as OrderRow[]).map(mapOrderRow);
  saveCachedOrders(mapped);
  return { data: mapped, needsSchemaSetup: false, source: 'supabase' };
}

export async function upsertOrderToStore(
  order: OrderRecord
): Promise<{ ok: boolean; needsSchemaSetup: boolean; error?: string }> {
  const { error } = await supabase
    .from('orders')
    .upsert(toOrderRow(order), { onConflict: 'id' });

  if (error) {
    return {
      ok: false,
      needsSchemaSetup: isMissingTableError(error),
      error: error.message,
    };
  }

  return { ok: true, needsSchemaSetup: false };
}

export async function fetchSurveys(): Promise<
  StoreLoadResult<SatisfactionSurvey>
> {
  const { data, error } = await supabase
    .from('satisfaction_surveys')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return {
      data: readCachedSurveys(),
      needsSchemaSetup: isMissingTableError(error),
      source: 'local',
    };
  }

  const mapped = (data as SurveyRow[]).map(mapSurveyRow);
  saveCachedSurveys(mapped);
  return { data: mapped, needsSchemaSetup: false, source: 'supabase' };
}

export async function insertSurveyToStore(
  survey: SatisfactionSurvey
): Promise<{ ok: boolean; needsSchemaSetup: boolean; error?: string }> {
  const { error } = await supabase.from('satisfaction_surveys').insert({
    id: survey.id,
    order_id: survey.orderId,
    order_number: survey.orderNumber,
    customer_email: survey.customerEmail,
    customer_name: survey.customerName,
    score: survey.score,
    comment: survey.comment,
    fulfillment_type: survey.fulfillmentType,
    created_at: survey.createdAt,
  });

  if (error) {
    return {
      ok: false,
      needsSchemaSetup: isMissingTableError(error),
      error: error.message,
    };
  }

  return { ok: true, needsSchemaSetup: false };
}

export async function fetchShopReviews(): Promise<
  StoreLoadResult<AtmosphereReview>
> {
  const { data, error } = await supabase
    .from('shop_reviews')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return {
      data: readCachedReviews(),
      needsSchemaSetup: isMissingTableError(error),
      source: 'local',
    };
  }

  const mapped = (data as ReviewRow[]).map(mapReviewRow);
  saveCachedReviews(mapped);
  return { data: mapped, needsSchemaSetup: false, source: 'supabase' };
}

export async function insertShopReviewToStore(
  review: AtmosphereReview
): Promise<{ ok: boolean; needsSchemaSetup: boolean; error?: string }> {
  const { error } = await supabase.from('shop_reviews').insert({
    id: review.id,
    author_name: review.authorName,
    author_role: review.authorRole,
    visit_context: review.visitContext,
    rating: review.rating,
    comment: review.comment,
    created_at: review.createdAt,
  });

  if (error) {
    return {
      ok: false,
      needsSchemaSetup: isMissingTableError(error),
      error: error.message,
    };
  }

  return { ok: true, needsSchemaSetup: false };
}

export function generateOrderNumber(existing: OrderRecord[]): string {
  const seq = existing.length + 1;
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(10 + Math.random() * 89));
  return `BM-${mm}${dd}-${String(seq).padStart(3, '0')}${rand}`;
}
