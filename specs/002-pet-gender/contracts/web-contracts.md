# Web Contracts: Pet Gender/Sex Enum

**Feature**: 002-pet-gender  
**Date**: 2026-05-06

---

## Modified Form: Create/Update Pet

**URL**: `GET/POST /owners/{ownerId}/pets/new` and `/owners/{ownerId}/pets/{petId}/edit`  
**View**: `createOrUpdatePetForm.jsp`  
**Model Attribute**: `pet` (type: `Pet`)

### New Form Field

| Property | Value |
|----------|-------|
| Field name | `gender` |
| Input type | `<select>` dropdown |
| Binding | `GenderFormatter` (String ↔ Gender) |
| Required | No (optional) |

### Dropdown Options

```html
<select name="gender">
  <option value="">-- Seleccionar --</option>
  <option value="MALE">Macho</option>
  <option value="FEMALE">Hembra</option>
  <option value="UNKNOWN">Desconocido</option>
</select>
```

### POST Binding

| Submitted value | Bound to `pet.gender` |
|----------------|----------------------|
| `"MALE"` | `Gender.MALE` |
| `"FEMALE"` | `Gender.FEMALE` |
| `"UNKNOWN"` | `Gender.UNKNOWN` |
| `""` | `null` |

---

## Modified View: Owner Details

**URL**: `GET /owners/{ownerId}`  
**View**: `ownerDetails.jsp`  
**Change**: Add gender column/field to the pet information display

### Display Logic

| `pet.gender` value | Displayed text |
|--------------------|---------------|
| `MALE` | Macho |
| `FEMALE` | Hembra |
| `UNKNOWN` | Desconocido |
| `null` | *(blank)* |

### Rendering

```jsp
<td>
  <c:choose>
    <c:when test="${pet.gender == 'MALE'}">Macho</c:when>
    <c:when test="${pet.gender == 'FEMALE'}">Hembra</c:when>
    <c:when test="${pet.gender == 'UNKNOWN'}">Desconocido</c:when>
    <c:otherwise></c:otherwise>
  </c:choose>
</td>
```

---

## No New Endpoints

This feature does not introduce new HTTP endpoints. Gender is captured and displayed through existing pet create/edit and owner detail flows.
