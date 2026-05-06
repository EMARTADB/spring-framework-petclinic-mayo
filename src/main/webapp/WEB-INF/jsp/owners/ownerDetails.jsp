<%@ page session="false" trimDirectiveWhitespaces="true" %>
<%@ taglib prefix="spring" uri="http://www.springframework.org/tags" %>
<%@ taglib prefix="fn" uri="http://java.sun.com/jsp/jstl/functions" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="petclinic" tagdir="/WEB-INF/tags" %>

<petclinic:layout pageName="owners">

    <h2 id="ownerInformation">Owner Information</h2>

    <c:if test="${not empty message}">
        <div class="alert alert-success alert-dismissible" role="alert">
            <c:out value="${message}"/>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    </c:if>
    <c:if test="${not empty error}">
        <div class="alert alert-danger alert-dismissible" role="alert">
            <c:out value="${error}"/>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    </c:if>

    <table class="table table-striped" aria-describedby="ownerInformation">
        <tr>
            <th id="name">Name</th>
            <td headers="name"><strong><c:out value="${owner.firstName} ${owner.lastName}"/></strong></td>
        </tr>
        <tr>
            <th id="address">Address</th>
            <td headers="address"><c:out value="${owner.address}"/></td>
        </tr>
        <tr>
            <th id="city">City</th>
            <td headers="city"><c:out value="${owner.city}"/></td>
        </tr>
        <tr>
            <th id="telephone">Telephone</th>
            <td headers="telephone"><c:out value="${owner.telephone}"/></td>
        </tr>
    </table>

    <spring:url value="{ownerId}/edit" var="editUrl">
        <spring:param name="ownerId" value="${owner.id}"/>
    </spring:url>
    <a href="${fn:escapeXml(editUrl)}" class="btn btn-primary">Edit Owner</a>

    <spring:url value="{ownerId}/pets/new" var="addUrl">
        <spring:param name="ownerId" value="${owner.id}"/>
    </spring:url>
    <a href="${fn:escapeXml(addUrl)}" class="btn btn-primary">Add New Pet</a>

    <br/>
    <br/>
    <br/>
    <h2 id="petsAndVisits">Pets and Visits</h2>

    <%-- Status filter dropdown (T023) --%>
    <div class="mb-3">
        <form method="get" class="d-inline-flex align-items-center gap-2">
            <label for="statusFilter" class="form-label mb-0">Filter by status:</label>
            <select id="statusFilter" name="statusFilter" class="form-select form-select-sm" style="width:auto;"
                    onchange="this.form.submit()">
                <option value="ALL"    ${statusFilter == 'ALL'    || empty statusFilter ? 'selected' : ''}>All</option>
                <option value="ACTIVE" ${statusFilter == 'ACTIVE' ? 'selected' : ''}>Active only</option>
                <option value="INACTIVE" ${statusFilter == 'INACTIVE' ? 'selected' : ''}>Inactive only</option>
            </select>
        </form>
    </div>

    <table class="table table-striped" aria-describedby="petsAndVisits">
        <c:forEach var="pet" items="${owner.pets}">
            <%-- T023/T024: apply filter and show status badge --%>
            <c:if test="${empty statusFilter || statusFilter == 'ALL'
                          || (statusFilter == 'ACTIVE'   && pet.status == 'ACTIVE')
                          || (statusFilter == 'INACTIVE' && pet.status == 'INACTIVE')}">
            <tr>
                <th scope="col">
                    <dl class="dl-horizontal">
                        <dt>Name</dt>
                        <dd>
                            <c:out value="${pet.name}"/>
                            <%-- T024: status badge --%>
                            <c:choose>
                                <c:when test="${pet.status == 'ACTIVE'}">
                                    <span class="badge pet-status-active ms-1">Active</span>
                                </c:when>
                                <c:otherwise>
                                    <span class="badge pet-status-inactive ms-1">Inactive</span>
                                </c:otherwise>
                            </c:choose>
                        </dd>
                        <dt>Birth Date</dt>
                        <dd><petclinic:localDate date="${pet.birthDate}" pattern="yyyy-MM-dd"/></dd>
                        <dt>Type</dt>
                        <dd><c:out value="${pet.type.name}"/></dd>
                    </dl>
                </th>
                <td>
                    <table class="table-condensed" aria-describedby="petsAndVisits">
                        <thead>
                        <tr>
                            <th id="visitDate">Visit Date</th>
                            <th id="visitDescription">Description</th>
                        </tr>
                        </thead>
                        <c:forEach var="visit" items="${pet.visits}">
                            <tr class="${visit.cancelled ? 'pet-visit-cancelled' : ''}">
                                <td headers="visitDate"><petclinic:localDate date="${visit.date}" pattern="yyyy-MM-dd"/></td>
                                <td headers="visitDescription">
                                    <c:out value="${visit.description}"/>
                                    <c:if test="${visit.cancelled}">
                                        <span class="badge pet-status-inactive ms-1">Cancelled</span>
                                    </c:if>
                                </td>
                            </tr>
                        </c:forEach>
                        <tr>
                            <td>
                                <spring:url value="/owners/{ownerId}/pets/{petId}/edit" var="petUrl">
                                    <spring:param name="ownerId" value="${owner.id}"/>
                                    <spring:param name="petId" value="${pet.id}"/>
                                </spring:url>
                                <a href="${fn:escapeXml(petUrl)}">Edit Pet</a>
                            </td>
                            <td>
                                <spring:url value="/owners/{ownerId}/pets/{petId}/visits/new" var="visitUrl">
                                    <spring:param name="ownerId" value="${owner.id}"/>
                                    <spring:param name="petId" value="${pet.id}"/>
                                </spring:url>
                                <c:if test="${pet.status == 'ACTIVE'}">
                                    <a href="${fn:escapeXml(visitUrl)}">Add Visit</a>
                                </c:if>
                            </td>
                            <td>
                                <%-- T019/T020: activate button + modal --%>
                                <c:if test="${pet.status == 'INACTIVE'}">
                                    <button type="button" class="btn btn-sm btn-success"
                                            data-bs-toggle="modal"
                                            data-bs-target="#activateModal${pet.id}">
                                        Activate
                                    </button>
                                </c:if>
                                <%-- T016: deactivate button + modal --%>
                                <c:if test="${pet.status == 'ACTIVE'}">
                                    <button type="button" class="btn btn-sm btn-warning"
                                            data-bs-toggle="modal"
                                            data-bs-target="#deactivateModal${pet.id}">
                                        Deactivate
                                    </button>
                                </c:if>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            </c:if>
        </c:forEach>
    </table>

    <%-- T016 & T019/T020: modals for each pet --%>
    <c:forEach var="pet" items="${owner.pets}">

        <%-- Deactivate modal (T016) --%>
        <div class="modal fade" id="deactivateModal${pet.id}" tabindex="-1"
             aria-labelledby="deactivateModalLabel${pet.id}" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="deactivateModalLabel${pet.id}">
                            Deactivate Pet: <c:out value="${pet.name}"/>
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <p>Are you sure you want to deactivate <strong><c:out value="${pet.name}"/></strong>?</p>
                        <p class="text-warning">All future visits will be automatically cancelled.</p>
                        <spring:url value="/owners/{ownerId}/pets/{petId}/deactivate" var="deactivateUrl">
                            <spring:param name="ownerId" value="${owner.id}"/>
                            <spring:param name="petId" value="${pet.id}"/>
                        </spring:url>
                        <form method="post" action="${fn:escapeXml(deactivateUrl)}" id="deactivateForm${pet.id}">
                            <div class="mb-3">
                                <label for="reason${pet.id}" class="form-label">Reason (optional)</label>
                                <input type="text" class="form-control" id="reason${pet.id}" name="reason"
                                       placeholder="e.g. Deceased, moved away..."/>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="submit" form="deactivateForm${pet.id}" class="btn btn-warning">
                            Confirm Deactivation
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <%-- Activate modal (T020) --%>
        <div class="modal fade" id="activateModal${pet.id}" tabindex="-1"
             aria-labelledby="activateModalLabel${pet.id}" aria-hidden="true">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="activateModalLabel${pet.id}">
                            Activate Pet: <c:out value="${pet.name}"/>
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <p>Are you sure you want to reactivate <strong><c:out value="${pet.name}"/></strong>?</p>
                        <p class="text-info">The pet will be marked as active and can receive new visits.</p>
                        <spring:url value="/owners/{ownerId}/pets/{petId}/activate" var="activateUrl">
                            <spring:param name="ownerId" value="${owner.id}"/>
                            <spring:param name="petId" value="${pet.id}"/>
                        </spring:url>
                        <form method="post" action="${fn:escapeXml(activateUrl)}" id="activateForm${pet.id}">
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="submit" form="activateForm${pet.id}" class="btn btn-success">
                            Confirm Activation
                        </button>
                    </div>
                </div>
            </div>
        </div>

    </c:forEach>

</petclinic:layout>
