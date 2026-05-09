import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);
export const FROM   = "HD Restaurant Group <no-reply@hdrestaurantgroup.com>";
export const ADMIN  = process.env.ADMIN_EMAIL ?? "hello@hdrestaurantgroup.com";
