export const Notifications = (notifications = {}, options = {}) => {
    const mensajes = notifications.mensaje || [];
    const itemsPerPage = options.itemsPerPage || 9;
    let currentPage = 1;
    const totalPages = Math.ceil(mensajes.length / itemsPerPage) || 1;

    // Montaje: se crea UNA sola vez (mismo patrón que ya corregimos en Notifications)
    if ($("#notifications-root").length === 0) {
        $("body").append(`
            <div id="notifications-root" class="container-fluid px-3 px-md-4">

                <!-- Toolbar: filtros + paginación en una sola barra -->
                <div id="banner-root" class="d-flex flex-wrap align-items-center justify-content-between gap-3 bg-light border rounded-3 shadow-sm p-1 mb-2">

                    <!-- Filtros agrupados, no botones sueltos -->
                    <div class="btn-group gap-3" role="group" id="notifications-filters" aria-label="Filtros de notificaciones">
                        <button class="btn btn-sm btn-primary active" data-filter="all">
                            <i class="bi bi-grid-fill me-1"></i>Todas
                        </button>
                        <button class="btn btn-sm btn-warning active" data-filter="all">
                            <i class="bi bi-truck me-1"></i>Agrupar por unidad
                        </button>
                        <button class="btn btn-sm btn-danger" data-filter="pending">
                            <i class="bi bi-exclamation-circle-fill me-1"></i>No atendidas
                        </button>
                        <button class="btn btn-sm btn-success" data-filter="attended">
                            <i class="bi bi-check-circle-fill me-1"></i>Atendidas
                        </button>
                    </div>

                    <!-- Paginación: propio flex-item, se envuelve debajo en mobile -->
                    <nav id="notifications-pagination" class="d-flex justify-content-center flex-grow-1 flex-md-grow-0"></nav>
                </div>

                <!-- Grid de cards 
                <div id="notifications-container" class="row g-3"></div>-->
            </div>
        `);
    }

    if ($("#notifications-container").length === 0) {
        $("#notifications-root").append(`
            <div id="notifications-container"
                class="col-12 d-flex flex-wrap justify-content-center gap-2 notifications-scroll">
            </div>
        `);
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
            const renderedNotification = parseNotification(notification?.notification_description || "");

            $container.append(`
                <div class="col-12 col-sm-6 col-lg-3 col-xl-3 d-flex">
                    <div class="card notification-card shadow-sm flex-fill h-100">
                        <div class="card-header d-flex justify-content-between align-items-center gap-2"
                            style="background-color: ${notification?.color || '#f8f9fa'};">
                            <span class="d-flex align-items-center gap-2 text-truncate">
                                <i class="bi bi-truck text-secondary"></i>
                                <span>${renderedNotification.unit}</span>
                            </span>
                            <span class="badge ${statusClass} d-flex align-items-center gap-1">
                                <i class="bi ${statusIcon}"></i>
                                ${statusLabel}
                            </span>
                        </div>

                        <div class="card-body d-flex flex-column">
                            <ul class="list-unstyled d-flex flex-column gap-2 flex-grow-1">
                                <li class="d-flex align-items-center gap-2 text-muted">
                                    <i class="bi bi-info text-secondary"></i>
                                    <span>Variacion de temperatura</span>
                                </li>

                                ${renderedNotification?.speed != null ? `
                                    <li class="d-flex align-items-center gap-2 text-muted">
                                        <i class="bi bi-speedometer2 text-primary"></i>
                                        <span>${renderedNotification.speed} km/h</span>
                                    </li>` : ''}

                                ${renderedNotification?.temperature != null ? `
                                    <li class="d-flex align-items-center gap-2 text-muted">
                                        <i class="bi bi-thermometer-half ${renderedNotification.temperature > 30 ? 'text-danger' : 'text-info'}"></i>
                                        <span>${renderedNotification.temperature} °C</span>
                                    </li>` : ''}

                                ${renderedNotification?.ubication != null ? `
                                    <li class="d-flex align-items-start gap-2 text-muted">
                                        <i class="bi bi-pin-map-fill text-secondary mt-1"></i>
                                        <span>${renderedNotification.ubication}</span>
                                    </li>` : ''}

                                ${renderedNotification?.unit == null && renderedNotification?.speed == null &&
                    renderedNotification?.temperature == null && renderedNotification?.ubication == null ? `
                                    <li class="d-flex align-items-start gap-2 text-muted">
                                        <i class="bi bi-chat-left-text-fill text-secondary mt-1"></i>
                                        <span>${notification?.notification_description || 'Descripción de notificación no disponible'}</span>
                                    </li>` : ''}
                            </ul>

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

    const getPageNumbers = (current, total, delta = 2) => {
        const range = [];
        const rangeWithDots = [];
        let last = null;

        for (let i = 1; i <= total; i++) {
            // Siempre mostramos: primera, última, y las que estén cerca de la actual (± delta)
            if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
                range.push(i);
            }
        }

        range.forEach((page) => {
            if (last !== null) {
                if (page - last === 2) {
                    // hueco de un solo número -> mejor mostrarlo en vez de "..."
                    rangeWithDots.push(last + 1);
                } else if (page - last > 2) {
                    rangeWithDots.push('...');
                }
            }
            rangeWithDots.push(page);
            last = page;
        });

        return rangeWithDots;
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

        getPageNumbers(currentPage, totalPages).forEach((page) => {
            if (page === '...') {
                $ul.append(`
                <li class="page-item disabled">
                    <span class="page-link">…</span>
                </li>
            `);
            } else {
                $ul.append(`
                <li class="page-item ${page === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${page}">${page}</a>
                </li>
            `);
            }
        });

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