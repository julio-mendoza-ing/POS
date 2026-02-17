import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// Formatear moneda
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
    }).format(amount);
}

// Formatear fecha
export function formatDate(date: string | Date): string {
    return new Intl.DateTimeFormat('es-MX', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(date));
}

// Formatear fecha corta
export function formatDateShort(date: string | Date): string {
    return new Intl.DateTimeFormat('es-MX', {
        dateStyle: 'short',
    }).format(new Date(date));
}

// Generar folio de venta
export function generateFolio(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `V-${timestamp}${random}`.slice(0, 12);
}
