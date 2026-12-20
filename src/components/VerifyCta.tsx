"use client";

export function VerifyCta({ checkoutUrl, className = "btn primary" }: { checkoutUrl?: string; className?: string }) {
  if (checkoutUrl) {
    return (
      <a className={className} href={checkoutUrl}>
        Verify Your School — $59/yr
      </a>
    );
  }

  return (
    <a
      className={className}
      href="#claim"
      onClick={(event) => {
        event.preventDefault();
        document.getElementById("claim")?.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", "#claim");
      }}
    >
      Verify Your School — $59/yr
    </a>
  );
}
