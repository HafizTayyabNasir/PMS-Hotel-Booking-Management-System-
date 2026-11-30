import { test, expect } from "@playwright/test";

test("Paramount PMS full client demo flow", async ({ page }) => {
  // 1. Login as Owner
  await page.goto("/login");
  await page.getByRole("button", { name: /Owner/i }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  // 2. Reset Demo
  await page.getByRole("button", { name: /Reset Demo/i }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Reset Demo" })
    .click();

  // 3. Dashboard visible
  await expect(
    page.getByRole("heading", { name: "Operations Dashboard" })
  ).toBeVisible();

  // 4. Karachi Calendar -> book 101 (10 Dec -> 11 Dec)
  await page.getByRole("link", { name: "Room Calendar" }).click();
  await expect(page).toHaveURL(/\/calendar/);
  await page
    .getByRole("button", { name: "Book Room 101 on 2026-12-10" })
    .click();

  await page.getByLabel("Guest Name *").fill("E2E Test Guest");
  await page.getByLabel("Phone *").fill("+92-300-1112233");
  await page.getByRole("button", { name: "Confirm Booking" }).click();
  await expect(page.getByText("E2E Test Guest").first()).toBeVisible();

  // 5. Overlapping booking on Room 101 is blocked
  await page.getByRole("button", { name: /New Booking/i }).click();
  await page.getByLabel("Guest Name *").fill("Overlap Guest");
  await page.getByLabel("Phone *").fill("+92-300-9998877");
  // Room 101 is default first room, check-in 2026-12-10 -> 2026-12-11 overlaps
  await page.getByRole("button", { name: "Confirm Booking" }).click();
  await expect(
    page.getByText(/already has an active booking/i)
  ).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  // 6. Open E2E Test Guest reservation -> Check In
  await page.getByText("E2E Test Guest").first().click();
  await expect(page).toHaveURL(/\/reservations\//);
  await page.getByRole("button", { name: "Check In" }).click();
  await expect(page.getByText("Checked In").first()).toBeVisible();

  // 7. Open Billing -> Pay 3,000 -> Pay 5,800 -> Check Out -> Invoice
  await page.getByRole("link", { name: "Open Billing" }).click();
  await expect(page).toHaveURL(/\/billing\//);
  await expect(page.getByText("PKR 8,800").first()).toBeVisible();

  await page.getByPlaceholder("8800").fill("3000");
  await page.getByRole("button", { name: "Record Payment" }).click();
  await expect(page.getByText("PKR 5,800").first()).toBeVisible();

  await page.getByPlaceholder("5800").fill("5800");
  await page.getByRole("button", { name: "Record Payment" }).click();
  await expect(page.getByText("Settled")).toBeVisible();

  await page.getByRole("button", { name: "Check Out" }).click();
  await expect(page.getByText("INV-KHI-0001", { exact: true })).toBeVisible();

  // View printable invoice
  await page.getByRole("link", { name: /View \/ Print Invoice/i }).click();
  await expect(page).toHaveURL(/\/invoice/);
  await expect(page.getByText("INV-KHI-0001").first()).toBeVisible();
  await expect(page.getByText("Sample tax (10% excl.)").first()).toBeVisible();

  // 8. Housekeeping -> mark Room 101 Clean
  await page.getByRole("link", { name: "Housekeeping" }).click();
  await expect(page).toHaveURL(/\/housekeeping/);
  await page.getByRole("button", { name: "Mark Clean" }).first().click();

  // 9. Switch to Islamabad & Channel Manager -> Simulate Agoda twice (idempotent)
  await page.getByLabel("Select property").selectOption("prop-isb");
  await page.getByRole("link", { name: "Channel Manager" }).click();
  await expect(page).toHaveURL(/\/channel-manager/);

  await page.getByRole("button", { name: "Simulate Agoda Booking" }).click();
  await expect(page.getByText(/confirmed as ISB-\d{4}/i).first()).toBeVisible();

  await page.getByRole("button", { name: "Simulate Agoda Booking" }).click();
  await expect(page.getByText(/Already received: AGD-DEMO-001/i).first()).toBeVisible();

  // 10. Reports
  await page.getByRole("link", { name: "Reports" }).click();
  await expect(page).toHaveURL(/\/reports/);
  await expect(
    page.getByRole("heading", { name: "Booking Source Breakdown" })
  ).toBeVisible();

  // 11. Settings -> change tax to 15% and verify old invoice unchanged
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByLabel("Tax Rate (%)").fill("15");
  await page.getByRole("button", { name: "Save Tax Settings" }).click();

  await page.getByRole("link", { name: "Billing" }).click();
  await page.getByLabel("Select property").selectOption("prop-khi");
  await page.getByRole("row", { name: /INV-KHI-0001/i }).click();
  await expect(page.getByText("Sample tax (10% excl.)").first()).toBeVisible();
  await expect(page.getByText("PKR 8,800").first()).toBeVisible();

  // 12. Future Add-ons
  await page.getByRole("link", { name: "Future Add-ons" }).click();
  await expect(
    page.getByText("Preview - not included in current scope")
  ).toBeVisible();

  // 13. Refresh -> data persists
  await page.reload();
  await page.getByRole("link", { name: "Billing" }).click();
  await expect(page.getByText("INV-KHI-0001").first()).toBeVisible();

  // 14. Reset Demo -> Log out -> Login as Housekeeping (only board visible)
  await page.getByRole("button", { name: /Reset Demo/i }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Reset Demo" })
    .click();

  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.getByRole("button", { name: /Housekeeping/i }).click();
  await expect(page).toHaveURL(/\/housekeeping/);
  await expect(page.getByRole("link", { name: "Dashboard" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Housekeeping" })).toBeVisible();
});

test("Public website direct booking syncs to PMS", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: /Paramount Hospitality Group/i,
    })
  ).toBeVisible();

  // Karachi and Islamabad cards appear first on home page
  await expect(page.getByText("Open Karachi")).toBeVisible();
  await expect(page.getByText("Open Islamabad")).toBeVisible();

  // Click Karachi card -> only Karachi stays appear
  await page.getByText("Open Karachi").click();
  await expect(page).toHaveURL(/\/stays\/karachi/);
  await expect(
    page.getByRole("heading", { name: "Karachi — Paramount Hotel" })
  ).toBeVisible();
  await expect(
    page.getByText("Deluxe Room — Paramount Karachi").first()
  ).toBeVisible();
  await expect(
    page.locator("main").getByText("Standard Room — Paramount Islamabad")
  ).toHaveCount(0);

  // Book first available Karachi room from city page
  await page.getByRole("button", { name: "Book Now" }).first().click();
  await page.getByLabel("Full Name *").fill("Website Direct Guest");
  await page.getByLabel("Phone *").fill("+92-300-5554433");
  await page.getByRole("button", { name: "Confirm Direct Booking" }).click();

  await expect(page.getByText(/Booking Confirmed!/i)).toBeVisible();
  await page.getByRole("button", { name: /Open Staff PMS/i }).click();
  await expect(page).toHaveURL(/\/login/);

  // Log in as Owner and verify the website booking appears in Reservations
  await page.getByRole("button", { name: /Owner/i }).click();
  await page.getByRole("link", { name: "Reservations" }).click();
  await expect(page).toHaveURL(/\/reservations/);
  await expect(page.getByText("Website Direct Guest").first()).toBeVisible();

  // Verify Daraz-style stays routes, About, and Contact pages load
  await page.goto("/stays/two-bed");
  await expect(
    page.getByRole("heading", { name: "Two Bed Flats" })
  ).toBeVisible();
  await page.goto("/about");
  await expect(
    page.getByRole("heading", {
      name: /Modern Pakistani Hospitality/i,
    })
  ).toBeVisible();
  await page.goto("/contact");
  await expect(
    page.getByRole("heading", { name: /Contact & Reservations Desk/i })
  ).toBeVisible();
});
