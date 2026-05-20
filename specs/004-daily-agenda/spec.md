# Daily Agenda

> **Source**: [#6](https://github.com/EMARTADB/spring-framework-petclinic-speckit/issues/6) — imported on 2026-05-11

## Overview

This feature adds a Daily Agenda page to the PetClinic application, allowing clinic staff to view all scheduled visits for a given date. The page is accessible from the main navigation and supports date selection and optional filtering by veterinarian.

## Problem Statement

Clinic staff currently have no consolidated view of the day's appointments. A Daily Agenda page provides an at-a-glance overview of all visits for a selected date, improving scheduling visibility and operational efficiency.

## Requirements

### Functional Requirements

- FR-1: A new "Agenda" entry must be added to the main navigation menu.
- FR-2: The Agenda page must display all visits scheduled for a selected date.
- FR-3: The default date shown on the Agenda page must be today's date.
- FR-4: A date picker must allow the user to change the displayed date.
- FR-5: The visits table must show: pet name, owner name, vet name, and visit description.
- FR-6: The page must support optional filtering of visits by veterinarian via a dropdown.

### Non-Functional Requirements

- NFR-1: The feature must follow the existing Spring MVC layered architecture (Controller → Service → Repository).

## User Scenarios

### Scenario 1: View today's agenda on page load

**Given** the user navigates to the Agenda page
**When** the page loads
**Then** the visits table displays all visits scheduled for today's date

### Scenario 2: Change the agenda date

**Given** the user is on the Agenda page
**When** the user selects a different date using the date picker
**Then** the visits table updates to show visits for the selected date

### Scenario 3: Visits display complete information

**Given** the Agenda page is showing visits for a date
**When** the user views the table
**Then** each row shows the pet name, owner name, vet name, and visit description

## Acceptance Criteria

- [ ] AC-1: A new "Agenda" menu entry appears in the navigation.
- [ ] AC-2: The Agenda page loads and displays visits for today's date by default.
- [ ] AC-3: A date picker is present and changing the date refreshes the visit list.
- [ ] AC-4: The visits table columns include: pet name, owner name, vet name, description.
- [ ] AC-5: An optional vet filter dropdown is available to narrow results by veterinarian.
- [ ] AC-6: E2E test: navigate to Agenda → page loads with today's date.
- [ ] AC-7: E2E test: change date → table updates with correct visits.
- [ ] AC-8: E2E test: visits show pet, owner, and vet information.

## Out of Scope

- Editing or cancelling visits from the Agenda page.
- Pagination of the visits table.

## Implementation Notes

The following files are identified for creation or modification:

- `ClinicService.java` — add `findVisitsByDate(LocalDate date)`
- `ClinicServiceImpl.java` — implement the new service method
- `VisitRepository.java` — add query method
- `JpaVisitRepositoryImpl.java` — implement the repository query
- `AgendaController.java` — new Spring MVC controller
- `src/main/webapp/WEB-INF/jsp/agenda/dailyAgenda.jsp` — new JSP view
- `menu.tag` — add Agenda menu item
