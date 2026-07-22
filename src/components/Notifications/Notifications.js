export const Notifications = (notifications = {}, options = {}) => {
    const mensajes = notifications.mensaje || [];
    const itemsPerPage = options.itemsPerPage || 6;
    let currentPage = 1;
    const totalPages = Math.ceil(mensajes.length / itemsPerPage) || 1;

    $("body").append("<div id='notifications-root' class='container-fluid row'></div>");

    // Contenedores (se crean una sola vez)
    if ($("#notifications-pagination").length === 0) {
        $("#notifications-root").append(`<nav id="notifications-pagination" class="col-12 d-flex justify-content-center"></nav>`);
    }
    if ($("#notifications-container").length === 0) {
        $("#notifications-root").append(`<div id="notifications-container" class="col-12 d-flex flex-wrap justify-content-center gap-2"></div>`);
    }

    const renderCards = (page) => {
        const $container = $("#notifications-container").empty();
        const start = (page - 1) * itemsPerPage;
        const pageItems = mensajes.slice(start, start + itemsPerPage);

        pageItems.forEach((notification) => {
            const isAttended = !!notification?.attended;
            const statusClass = isAttended ? "text-bg-success" : "text-bg-warning";
            const statusIcon = isAttended ? "bi-check-circle-fill" : "bi-exclamation-circle-fill";
            const statusLabel = isAttended ? "Atendida" : "No atendida";

            $container.append(`
            <div class="col-12 col-sm-6 col-lg-4 col-xl-3 d-flex">
                <div class="card notification-card shadow-sm flex-fill h-100">
                    <div class="card-header d-flex justify-content-between align-items-center gap-2"
                         style="background-color: ${notification?.color || '#f8f9fa'};">
                        <span class="d-flex align-items-center gap-2 text-truncate">
                            <i class="bi bi-geo-alt-fill"></i>
                            <span class="text-truncate">${notification?.unit_id || 'Unidad desconocida'}</span>
                        </span>
                        <span class="badge ${statusClass} d-flex align-items-center gap-1">
                            <i class="bi ${statusIcon}"></i>
                            ${statusLabel}
                        </span>
                    </div>

                    <div class="card-body d-flex flex-column">
                        <blockquote class="blockquote flex-grow-1 mb-3">
                            <p class="d-flex gap-2 mb-0">
                                <i class="bi bi-chat-left-text-fill text-secondary mt-1"></i>
                                <span>${notification?.notification_description || 'Descripción de notificación no disponible'}</span>
                            </p>
                        </blockquote>

                        <footer class="blockquote-footer d-flex align-items-center gap-2 mt-auto mb-0">
                            <i class="bi bi-clock-fill"></i>
                            ${notification?.date || 'Fecha no disponible'}
                        </footer>
                    </div>
                </div>
            </div>
        `);
        });
    };

    const renderPagination = () => {
        const $pagination = $("#notifications-pagination").empty();
        if (totalPages <= 1) return;

        const $ul = $(`<ul class="pagination"></ul>`);

        $ul.append(`
            <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage - 1}">Anterior</a>
            </li>
        `);

        for (let i = 1; i <= totalPages; i++) {
            $ul.append(`
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `);
        }

        $ul.append(`
            <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage + 1}">Siguiente</a>
            </li>
        `);

        $pagination.append($ul);
    };

    const goToPage = (page) => {
        if (page < 1 || page > totalPages) return;
        currentPage = page;
        renderCards(currentPage);
        renderPagination();
    };

    const parseNotification = (text = "") => {
    const unitMatch = text.match(/^(.+?):/);
    const tempMatch = text.match(/sensor TEMPERATURA activado con el valor\s+([-+]?\d+\.?\d*)\s*°C/i);
    const dateMatch = text.match(/En\s+(\d{2}\.\d{2}\.\d{4}\s+\d{2}:\d{2}:\d{2})/i);
    const speedMatch = text.match(/velocidad de\s+([-+]?\d+\.?\d*)\s*km\/h/i);
    const ubicationMatch = text.match(/cerca de\s+'([^']+)'/i);

    return {
        unit: unitMatch ? unitMatch[1].trim() : null,
        temperature: tempMatch ? parseFloat(tempMatch[1]) : null,
        date: dateMatch ? dateMatch[1].trim() : null,
        speed: speedMatch ? parseFloat(speedMatch[1]) : null,
        ubication: ubicationMatch ? ubicationMatch[1].trim() : null
    };
}; 

    // Delegación de eventos: evita listeners duplicados al re-renderizar
    $("#notifications-pagination").off("click").on("click", "a.page-link", function (e) {
        e.preventDefault();
        goToPage(parseInt($(this).data("page")));
    });

    goToPage(1);
};