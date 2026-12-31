const API_URL = "/suppliers";

const categories = {
    carne: "Carne",
    verduras_y_hortalizas: "Verduras y hortalizas",
    salsas_y_condimentos: "Salsas y condimentos",
    bebidas: "Bebidas",
    packaging: "Packaging",
    productos_limpieza: "Productos de limpieza",
    lacteos: "Lácteos",
    carbon_y_combustible: "Carbón y combustible"
};

const table = document.getElementById("suppliers-table");
const form = document.getElementById("supplier-form");
const filterCountry = document.getElementById("filter-country");
const filterCategory = document.getElementById("filter-category");
const listMessage = document.getElementById("list-message");
const formMessage = document.getElementById("form-message");
const supplierCount = document.getElementById("supplier-count");

let latestRequest = 0;

function showMessage(element, message, isError = false) {
    element.textContent = message;
    element.className = isError
        ? "error-message"
        : "success-message";
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        let message = error.detail || "Error en la API.";

        if (Array.isArray(message)) {
            message = message.map(item => item.msg).join(". ");
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

function initializeCategories() {
    const container = document.getElementById("category-options");

    Object.entries(categories).forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        filterCategory.appendChild(option);

        const wrapper = document.createElement("label");
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.name = "categories";
        checkbox.value = value;

        wrapper.append(checkbox, document.createTextNode(label));
        container.appendChild(wrapper);
    });
}

function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.appendChild(cell);
    return cell;
}

function renderSuppliers(suppliers) {
    table.replaceChildren();

    supplierCount.textContent =
        `Proveedores encontrados: ${suppliers.length}`;

    if (suppliers.length === 0) {
        const row = document.createElement("tr");
        const cell = addCell(row, "No se encontraron proveedores.");
        cell.colSpan = 8;
        table.appendChild(row);
        return;
    }

    suppliers.forEach(supplier => {
        const row = document.createElement("tr");

        addCell(row, supplier.name);
        addCell(row, supplier.country);

        addCell(
            row,
            supplier.categories
                .map(category => categories[category] || category)
                .join(", ")
        );

        addCell(
            row,
            new Intl.NumberFormat("es-CO").format(
                supplier.rate_per_unit
            )
        );

        addCell(row, supplier.currency);

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = `status-badge status-${supplier.status}`;

        badge.textContent = supplier.status === "active"
            ? "Activo"
            : "Suspendido";

        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        addCell(
            row,
            new Date(supplier.updated_at).toLocaleString("es-CO")
        );

        const actionsCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "actions";

        const rateButton = document.createElement("button");
        rateButton.textContent = "Editar tarifa";
        rateButton.addEventListener("click", () => updateRate(supplier));

        const statusButton = document.createElement("button");

        statusButton.textContent = supplier.status === "active"
            ? "Suspender"
            : "Activar";

        statusButton.addEventListener(
            "click",
            () => updateStatus(supplier)
        );

        actions.append(rateButton, statusButton);
        actionsCell.appendChild(actions);
        row.appendChild(actionsCell);

        table.appendChild(row);
    });
}

async function loadSuppliers() {
    const requestId = ++latestRequest;

    try {
        listMessage.textContent = "Cargando proveedores...";

        const params = new URLSearchParams();

        if (filterCountry.value) {
            params.set("country", filterCountry.value);
        }

        if (filterCategory.value) {
            params.set("category", filterCategory.value);
        }

        const suppliers = await apiRequest(
            `${API_URL}?${params.toString()}`
        );

        if (requestId !== latestRequest) return;

        renderSuppliers(suppliers);
        listMessage.textContent = "";

    } catch (error) {
        if (requestId !== latestRequest) return;

        table.replaceChildren();
        supplierCount.textContent = "";
        showMessage(listMessage, error.message, true);
    }
}

async function updateRate(supplier) {
    const input = prompt(
        `Nueva tarifa para ${supplier.name}:`,
        supplier.rate_per_unit
    );

    if (input === null) return;

    const rate = Number(input);

    if (!Number.isFinite(rate) || rate <= 0) {
        showMessage(
            listMessage,
            "La tarifa debe ser mayor que cero.",
            true
        );
        return;
    }

    try {
        await apiRequest(`${API_URL}/${supplier.id}/rate`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                rate_per_unit: rate
            })
        });

        await loadSuppliers();

    } catch (error) {
        showMessage(listMessage, error.message, true);
    }
}

async function updateStatus(supplier) {
    const newStatus = supplier.status === "active"
        ? "suspended"
        : "active";

    const confirmed = confirm(
        `¿Deseas cambiar el estado de ${supplier.name}?`
    );

    if (!confirmed) return;

    try {
        await apiRequest(`${API_URL}/${supplier.id}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status: newStatus
            })
        });

        await loadSuppliers();

    } catch (error) {
        showMessage(listMessage, error.message, true);
    }
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    const selectedCategories = Array.from(
        document.querySelectorAll(
            'input[name="categories"]:checked'
        )
    ).map(checkbox => checkbox.value);

    const supplier = {
        name: document.getElementById("name").value.trim(),
        country: document.getElementById("country").value,
        categories: selectedCategories,
        rate_per_unit: Number(
            document.getElementById("rate").value
        ),
        currency: document.getElementById("currency").value,
        status: document.getElementById("status").value,
        contact_email:
            document.getElementById("email").value.trim() || null,
        notes:
            document.getElementById("notes").value.trim() || null
    };

    if (!supplier.name) {
        showMessage(formMessage, "Escribe un nombre.", true);
        return;
    }

    if (selectedCategories.length === 0) {
        showMessage(
            formMessage,
            "Selecciona al menos una categoría.",
            true
        );
        return;
    }

    if (
        !Number.isFinite(supplier.rate_per_unit) ||
        supplier.rate_per_unit <= 0
    ) {
        showMessage(
            formMessage,
            "La tarifa debe ser mayor que cero.",
            true
        );
        return;
    }

    const expectedCurrency = supplier.country === "Colombia"
        ? "COP"
        : "USD";

    if (supplier.currency !== expectedCurrency) {
        showMessage(
            formMessage,
            "La moneda no corresponde al país seleccionado.",
            true
        );
        return;
    }

    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    try {
        await apiRequest(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(supplier)
        });

        form.reset();

        showMessage(
            formMessage,
            "Proveedor registrado correctamente."
        );

        filterCountry.value = "";
        filterCategory.value = "";

        await loadSuppliers();

    } catch (error) {
        showMessage(formMessage, error.message, true);

    } finally {
        submitButton.disabled = false;
    }
});

document.getElementById("country").addEventListener(
    "change",
    event => {
        document.getElementById("currency").value =
            event.target.value === "Colombia"
                ? "COP"
                : event.target.value === "USA"
                    ? "USD"
                    : "";
    }
);

filterCountry.addEventListener("change", loadSuppliers);
filterCategory.addEventListener("change", loadSuppliers);

document.getElementById("clear-filters").addEventListener(
    "click",
    () => {
        filterCountry.value = "";
        filterCategory.value = "";
        loadSuppliers();
    }
);

initializeCategories();
loadSuppliers();