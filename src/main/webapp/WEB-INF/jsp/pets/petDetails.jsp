<%@ page session="false" trimDirectiveWhitespaces="true" %>
<%@ taglib prefix="spring" uri="http://www.springframework.org/tags" %>
<%@ taglib prefix="fn" uri="http://java.sun.com/jsp/jstl/functions" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="petclinic" tagdir="/WEB-INF/tags" %>

<petclinic:layout pageName="pets">

    <h2>Pet Information</h2>

    <table class="table table-striped">
        <tr>
            <th>Name</th>
            <td><c:out value="${pet.name}"/></td>
        </tr>
        <tr>
            <th>Birth Date</th>
            <td><petclinic:localDate date="${pet.birthDate}" pattern="yyyy-MM-dd"/></td>
        </tr>
        <tr>
            <th>Type</th>
            <td><c:out value="${pet.type.name}"/></td>
        </tr>
        <tr>
            <th>Owner</th>
            <td><c:out value="${pet.owner.firstName} ${pet.owner.lastName}"/></td>
        </tr>
        <tr>
            <th>Status</th>
            <td>
                <c:choose>
                    <c:when test="${pet.status == 'ACTIVE'}">
                        <span class="badge badge-success">Active</span>
                    </c:when>
                    <c:otherwise>
                        <span class="badge badge-secondary">Inactive</span>
                    </c:otherwise>
                </c:choose>
            </td>
        </tr>
        <c:if test="${pet.statusChangedDate != null}">
            <tr>
                <th>Status Changed</th>
                <td><petclinic:localDateTime date="${pet.statusChangedDate}" pattern="yyyy-MM-dd HH:mm:ss"/></td>
            </tr>
        </c:if>
        <c:if test="${pet.statusChangedBy != null}">
            <tr>
                <th>Changed By</th>
                <td><c:out value="${pet.statusChangedBy}"/></td>
            </tr>
        </c:if>
    </table>

    <div class="btn-group" role="group">
        <spring:url value="/owners/{ownerId}/pets/{petId}/edit" var="editUrl">
            <spring:param name="ownerId" value="${pet.owner.id}"/>
            <spring:param name="petId" value="${pet.id}"/>
        </spring:url>
        <a href="${fn:escapeXml(editUrl)}" class="btn btn-primary">Edit Pet</a>

        <c:if test="${pet.status == 'ACTIVE'}">
            <spring:url value="/owners/{ownerId}/pets/{petId}/deactivate" var="deactivateUrl">
                <spring:param name="ownerId" value="${pet.owner.id}"/>
                <spring:param name="petId" value="${pet.id}"/>
            </spring:url>
            <form method="post" action="${fn:escapeXml(deactivateUrl)}" style="display: inline;">
                <button type="submit" class="btn btn-warning" 
                        onclick="return confirm('Are you sure you want to deactivate this pet? Future visits will be cancelled.')">
                    Deactivate Pet
                </button>
            </form>
        </c:if>

        <c:if test="${pet.status == 'INACTIVE'}">
            <spring:url value="/owners/{ownerId}/pets/{petId}/activate" var="activateUrl">
                <spring:param name="ownerId" value="${pet.owner.id}"/>
                <spring:param name="petId" value="${pet.id}"/>
            </spring:url>
            <form method="post" action="${fn:escapeXml(activateUrl)}" style="display: inline;">
                <button type="submit" class="btn btn-success" 
                        onclick="return confirm('Are you sure you want to activate this pet?')">
                    Activate Pet
                </button>
            </form>
        </c:if>

        <spring:url value="/owners/{ownerId}" var="ownerUrl">
            <spring:param name="ownerId" value="${pet.owner.id}"/>
        </spring:url>
        <a href="${fn:escapeXml(ownerUrl)}" class="btn btn-secondary">Back to Owner</a>
    </div>

</petclinic:layout>