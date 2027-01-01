// Menggabungkan nama kelas, mengabaikan nilai kosong.
export const cx = (...xs) => xs.filter(Boolean).join(' ')
