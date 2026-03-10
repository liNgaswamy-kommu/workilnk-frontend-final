import Swal from "sweetalert2";

/* ── Base config for centered modal alerts ── */
const baseModal = {
  background: "#1c1c24",
  color: "#f4f4f6",
  confirmButtonColor: "#e63232",
  customClass: {
    popup: "swal-popup-custom",
    title: "swal-title-custom",
    confirmButton: "swal-btn-custom",
    cancelButton: "swal-btn-ghost-custom",
  }
};

/* ── Toast (top-center) ── */
/* ── Toast (top-center) ── */
const baseToast = {
  toast: true,
  position: "top",
  showConfirmButton: false,
  timer: 2000,
  timerProgressBar: true,
  background: "#1c1c24",
  color: "#f4f4f6",
  customClass: { popup: "swal-toast-custom" },
  didOpen: (toast) => {
    const navbarH = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue("--navbar-h") || "64"
    );
    toast.style.marginTop = `${navbarH + 12}px`;
  }
};

export const formSuccess = (message) =>
  Swal.fire({ ...baseToast, icon: "success", title: message, iconColor: "#22c55e" });

export const formError = (message) =>
  Swal.fire({ ...baseToast, icon: "error", title: message, iconColor: "#ef4444", timer: 3000 });

export const confirmLogout = async () => {
  const res = await Swal.fire({
    ...baseModal,
    title: "Logout?",
    text: "You will be logged out of WorkiLnk",
    icon: "warning",
    iconColor: "#f59e0b",
    showCancelButton: true,
    confirmButtonText: "Yes, Logout",
    cancelButtonText: "Cancel",
    cancelButtonColor: "#374151",
    reverseButtons: true,
  });
  return res.isConfirmed;
};

export const confirmDelete = async () => {
  const result = await Swal.fire({
    ...baseModal,
    title: "Delete this task?",
    text: "This action cannot be undone",
    icon: "warning",
    iconColor: "#ef4444",
    showCancelButton: true,
    confirmButtonText: "Yes, Delete",
    cancelButtonText: "Cancel",
    cancelButtonColor: "#374151",
    reverseButtons: true,
    focusCancel: true,
  });
  return result.isConfirmed;
};

/* aliases */
export const toastSuccess = formSuccess;
export const toastError   = formError;
