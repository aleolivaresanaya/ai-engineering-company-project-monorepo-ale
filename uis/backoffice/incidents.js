const incidentForm = document.querySelector('#incident-form');
const csvFile = document.querySelector('#csv-file');
const analyzeButton = document.querySelector('#analyze-button');
const message = document.querySelector('#analysis-message');
const resultsSection = document.querySelector('#incident-results');
const downloadButton = document.querySelector('#download-results');

function showMessage(text, type = '') {
    message.textContent = text;
    message.className = type;
}

function renderRows(id, values, total) {
    const container = document.getElementById(id);
    container.replaceChildren();

    const entries = Object.entries(values);

    if (!entries.length) {
        container.textContent = 'Sin registros.';
        return;
    }

    entries.forEach(([label, count]) => {
        const row = document.createElement('div');
        row.className = 'incident-row';

        const heading = document.createElement('div');
        heading.className = 'incident-row-label';

        const name = document.createElement('span');
        name.textContent = label;

        const value = document.createElement('strong');
        const percent = total ? count / total * 100 : 0;
        value.textContent = `${count} (${percent.toFixed(1)}%)`;

        heading.append(name, value);

        const track = document.createElement('div');
        track.className = 'incident-track';

        const fill = document.createElement('div');
        fill.className = 'incident-fill';
        fill.style.width = `${Math.min(percent, 100)}%`;

        track.append(fill);
        row.append(heading, track);
        container.append(row);
    });
}

incidentForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    resultsSection.hidden = true;

    const file = csvFile.files[0];

    if (!file || !file.name.toLowerCase().endsWith('.csv')) {
        showMessage('Selecciona un archivo CSV valido.', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    analyzeButton.disabled = true;
    showMessage('Analizando archivo...');

    try {
        const response = await fetch('/api/incidents/analyze', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                typeof data.detail === 'string'
                    ? data.detail
                    : 'No se pudo analizar el archivo.'
            );
        }

        document.getElementById('total').textContent = data.total;
        document.getElementById('valid').textContent = data.valid;
        document.getElementById('invalid').textContent = data.invalid;

        document.getElementById('satisfaction').textContent =
            data.average_satisfaction === null
                ? 'Sin datos'
                : `${data.average_satisfaction.toFixed(2)}/5`;

        document.getElementById('satisfaction-count').textContent =
            `${data.satisfaction_count} casos cerrados con puntuacion`;

        renderRows('categories', data.category_counts, data.valid);
        renderRows('statuses', data.status_counts, data.valid);
        renderRows('scores', data.score_counts, data.satisfaction_count);
        renderRows('errors', data.error_counts, data.invalid);

        resultsSection.hidden = false;
        showMessage('Analisis completado correctamente.', 'success');

    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        analyzeButton.disabled = false;
    }
});

downloadButton.addEventListener('click', async () => {
    downloadButton.disabled = true;

    try {
        const response = await fetch('/api/incidents/results/export');

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.detail || 'Error al descargar.');
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'results.csv';
        document.body.append(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showMessage('Resultados descargados.', 'success');

    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        downloadButton.disabled = false;
    }
});
