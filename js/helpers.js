import { defaultIcon, visitIcon, homeIcon, jobIcon, parkIcon } from "./ui.js";

// gelen parametreye göre icon döndür
export function getNoteIcon(status) {
  switch (status) {
    case "visit":
      return visitIcon;
    case "home":
      return homeIcon;
    case "job":
      return jobIcon;
    case "park":
      return parkIcon;
    default:
      return defaultIcon;
  }
}

// tarihi formatla
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString("tr", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

// status değerine göre ekrana basılacak metin
export const getStatus = (status) => {
  switch (status) {
    case "visit":
      return "Ziyaret";
    case "home":
      return "Ev";
    case "job":
      return "İş";
    case "park":
      return "Park yeri";
    default:
      return "Tanımsız";
  }
};
