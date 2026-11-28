import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AreaDisplay } from "@/components/shared/area-display";
import { BoundaryTrustBadge } from "@/components/shared/boundary-trust-badge";
import { ListingStatusBadge } from "@/components/shared/listing-status-badge";
import { PriceDisplay } from "@/components/shared/price-display";

describe("Domain & Trust Shared Components", () => {
  it("renders ListingStatusBadge with localized EN and SW text", () => {
    const { rerender } = render(
      <ListingStatusBadge status="under_review" locale="en" />,
    );
    expect(screen.getByText("Under Review")).toBeInTheDocument();

    rerender(<ListingStatusBadge status="under_review" locale="sw" />);
    expect(screen.getByText("Inakaguliwa")).toBeInTheDocument();
  });

  it("clearly labels broker-drawn boundaries as indicative and not official surveys", () => {
    render(<BoundaryTrustBadge source="broker_drawn" locale="en" showDetail />);
    expect(
      screen.getByText("Indicative boundary (broker-drawn)"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Not an official cadastral or surveyed boundary/i),
    ).toBeInTheDocument();
  });

  it("renders BoundaryTrustBadge in Swahili", () => {
    render(<BoundaryTrustBadge source="broker_drawn" locale="sw" showDetail />);
    expect(
      screen.getByText("Mpaka wa makadirio (umechorwa na dalali)"),
    ).toBeInTheDocument();
    expect(screen.getByText(/Si upimaji rasmi wa ardhi/i)).toBeInTheDocument();
  });

  it("formats PriceDisplay in TZS with negotiable badge and tabular numerals", () => {
    render(
      <PriceDisplay
        amountTzs={28_000_000}
        pricePerSqmTzs={34_146}
        negotiable
        locale="en"
      />,
    );
    const priceNode = screen.getByText("TZS 28,000,000");
    expect(priceNode).toBeInTheDocument();
    expect(priceNode).toHaveClass("tabular-nums");
    expect(screen.getByText("Negotiable")).toBeInTheDocument();
  });

  it("prefixes AreaDisplay with Approx. by default and converts to acres", () => {
    render(<AreaDisplay areaSqm={4047} locale="en" />);
    expect(screen.getByText(/Approx\. 4,047 m²/)).toBeInTheDocument();
    expect(screen.getByText(/1\.00 acres/)).toBeInTheDocument();
  });

  it("renders fallback copy when AreaDisplay receives null", () => {
    render(<AreaDisplay areaSqm={null} locale="sw" />);
    expect(screen.getByText("Ukubwa haujawekwa")).toBeInTheDocument();
  });
});

