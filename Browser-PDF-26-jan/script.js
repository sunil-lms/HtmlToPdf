/* GLOBAL BACKGROUND */
const section = document.getElementById("global-main-background");
  const dropdown = document.getElementById("backgroundSelector");

  dropdown.addEventListener("change", function () {

    // Remove previously added background classes
    section.classList.remove(
      "bg-soft-sunrise-gradiant",
      "bg-festive-glow-gradiant",
      "bg-elegant-minimal-gradiant",
      "bg-pastel-gradiant",
      "bg-Soft-Lavender",
      "bg-Multicolor",
      "bg-baby-pink",
      "bg-Sky-Blue",
    );

    // Add selected class
    section.classList.add(this.value);

  });

/* GLOBAL BACKGROUND ALL CARDS */
document.getElementById("globalBackground").addEventListener("change", e => {
  document.querySelectorAll(".product-card").forEach(card => {
    card.className = card.className.replace(/bg-\S+/g, "");
    if (e.target.value !== "none") {
      card.classList.add(e.target.value);
    }
  });
});

/* GLOBAL SHADOW ALL CARDS*/
document.getElementById("globalShadow").addEventListener("change", e => {
  document.querySelectorAll(".product-card").forEach(card => {
    card.className = card.className.replace(/shadow-\S+/g, "");
    if (e.target.value !== "none") {
      card.classList.add(e.target.value);
    }
  });
});

/* DISCOUNT */
document.querySelectorAll(".product-card").forEach(card => {
  const mrp = Number(card.querySelector(".mrp span").innerText.replace("₹",""));
  const priceEl = card.querySelector(".ngsa strong");
  const saveEl = card.querySelector(".save-amount");

  card.querySelector(".discount").addEventListener("change", e => {
    const d = Number(e.target.value);
    const final = Math.round(mrp - (mrp * d / 100));
    priceEl.innerText = `₹${final}`;
    saveEl.innerText = `₹${mrp - final}`;
  });
});

// Datepicker
const fromInput = document.getElementById("fromDate");
const toInput = document.getElementById("toDate");
const dateText = document.getElementById("dateText");

const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

function updateBanner() {
  if (!fromInput.value || !toInput.value) return;

  const from = new Date(fromInput.value);
  const to = new Date(toInput.value);

  const fromDay = from.getDate();
  const toDay = to.getDate();

  const fromMonth = months[from.getMonth()];
  const toMonth = months[to.getMonth()];

  // SAME MONTH
  if (fromMonth === toMonth) {
    dateText.innerText = `${fromDay} ${fromMonth} TO ${toDay} ${toMonth}`;
  } 
  // DIFFERENT MONTH
  else {
    dateText.innerText = `${fromDay} ${fromMonth} TO ${toDay} ${toMonth}`;
  }
}

fromInput.addEventListener("change", updateBanner);
toInput.addEventListener("change", updateBanner);

// Generate pdf
function toBase64(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function () {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = this.naturalWidth;
        canvas.height = this.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(this, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } catch (e) {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function generatePDF() {
  const source = document.getElementById("pdf-root");
  if (!source) {
    alert("PDF container missing");
    return;
  }

  // Hide UI controls
  source.classList.add("pdf-mode");

  // Clone content
  const clone = source.cloneNode(true);

  // Remove UI elements
  clone.querySelectorAll("select, button, input[type='date']").forEach(el => el.remove());

  // Create PDF
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF("p", "mm", "a4");

  // Force width
  clone.style.width = "210mm";
  clone.style.background = "#fff";

  // Temporary container
  const temp = document.createElement("div");
  temp.style.position = "fixed";
  temp.style.left = "-10000px";
  temp.appendChild(clone);
  document.body.appendChild(temp);

  html2canvas(clone, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    logging: false,
    backgroundColor: "#fff"
  }).then(canvas => {
    const imgData = canvas.toDataURL("image/jpeg", 0.9);
    const imgWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save("festival-offers.pdf");

    // Cleanup
    document.body.removeChild(temp);
    source.classList.remove("pdf-mode");
  }).catch(err => {
    console.error("PDF failed:", err);
    document.body.removeChild(temp);
    source.classList.remove("pdf-mode");
  });
}


