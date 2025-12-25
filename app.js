let map;

/* ========= MARKERS & SHAPES ========= */
let markers1 = [];
let markers2 = [];
let circle = null;

/* ========= DATA HOLDERS ========= */
let data1 = [];
let data2 = [];

/* ================= MAP INIT ================= */
function initMap() {
    map = new mappls.Map("map", {
        center: [28.61, 77.23],
        zoom: 10,
        pitch: 40
    });
}

/* ================= RESET MAP ONLY ================= */
function resetMapOnly() {
    markers1.forEach(m => m.remove && m.remove());
    markers2.forEach(m => m.remove && m.remove());
    markers1 = [];
    markers2 = [];

    if (circle) {
        circle.remove();
        circle = null;
    }

    document.getElementById("map").style.display = "none";
}

/* ================= SHOW MAP ================= */
function showMap() {
    if (!data1.length || !data2.length) {
        alert("Please upload both Excel files first");
        return;
    }

    document.getElementById("map").style.display = "block";

    if (!map) initMap();

    map.resize();
    plotMarkers();
}

/* ================= LOAD EXCEL ================= */
function loadExcel(event, index) {
    resetMapOnly(); // clear map on every upload

    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = e => {
        const wb = XLSX.read(new Uint8Array(e.target.result), { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);

        const tbody = document.getElementById(`tbody${index}`);
        tbody.innerHTML = "";

        /* ========= EXCEL 1 ========= */
        if (index === 1) {
            data1 = []; // clear ONLY excel 1 data

            rows.forEach(r => {
                if (r.lat && r.lng) {
                    data1.push({
                        name: r.name || "Center",
                        lat: Number(r.lat),
                        lng: Number(r.lng)
                    });
                }
            });

            if (data1.length) {
                const r = data1[0];
                tbody.innerHTML = `
                    <tr>
                        <td>${r.name}</td>
                        <td>${r.lat}</td>
                        <td>${r.lng}</td>
                    </tr>`;
            }

            document.getElementById("section-1").style.display = "block";
        }

        /* ========= EXCEL 2 ========= */
        if (index === 2) {
            data2 = []; // clear ONLY excel 2 data

            rows.forEach(r => {
                if (r.lat && r.lng) {
                    const obj = {
                        name: r.name || "Location",
                        lat: Number(r.lat),
                        lng: Number(r.lng)
                    };
                    data2.push(obj);

                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td>${obj.name}</td>
                        <td>${obj.lat}</td>
                        <td>${obj.lng}</td>`;
                    tbody.appendChild(tr);
                }
            });

            document.getElementById("section-2").style.display = "block";
        }
    };

    reader.readAsArrayBuffer(file);
}

/* ================= PLOT MARKERS ================= */
function plotMarkers() {
    if (!map) return;

    const bounds = new mappls.LngLatBounds();

    /* ========= EXCEL 1 ========= */
    const c = data1[0];

    circle = new mappls.Circle({
        map,
        center: { lat: c.lat, lng: c.lng },
        radius: 1000,
        fillColor: "red",
        fillOpacity: 0.4,
        strokeColor: "red",
        strokeWidth: 2
    });

    const redMarker = new mappls.Marker({
        map,
        position: { lat: c.lat, lng: c.lng },
        icon_url: "https://maps.mappls.com/advancedmaps/examples/marker-red.png",
        icon_size: [32, 32]
    });
    markers1.push(redMarker);

    const blackDot = new mappls.Circle({
        map,
        center: { lat: c.lat, lng: c.lng },
        radius: 10,
        fillColor: "black",
        fillOpacity: 1,
        strokeColor: "black",
        strokeWidth: 1
    });
    markers1.push(blackDot);

    bounds.extend([c.lng, c.lat]);

    /* ========= EXCEL 2 ========= */
    data2.forEach(p => {
        const blueMarker = new mappls.Marker({
            map,
            position: { lat: p.lat, lng: p.lng }
        });
        markers2.push(blueMarker);
        bounds.extend([p.lng, p.lat]);
    });

    map.fitBounds(bounds, { padding: 80 });
}

/* ================= FULL RESET ================= */
function refreshPage() {
    location.reload(true);
}
