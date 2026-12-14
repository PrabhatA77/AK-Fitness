import { ArrowUpRight, Dumbbell } from "lucide-react";
import Logo from "../common/Logo";
import { useTranslation } from "react-i18next";

const quickLinks = [
  { label: "Home", href: "#home" },
  { label: "About Us", href: "#about" },
  { label: "Programs", href: "#programs" },
  { label: "Membership", href: "#membership" },
  { label: "Contact Us", href: "#contact" },
];

const programs = [
  "home.programs.strength.title",
  "footer.functionalFitness",
  "footer.cardioTraining",
  "home.programs.personal.title",
];

const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="contact"
      className="
        scroll-mt-24
        border-t border-border
        bg-secondary
      "
    >
      <div
        className="
          mx-auto max-w-7xl
          px-4 py-12
          sm:px-6 sm:py-16 lg:px-8
        "
      >
        <div
          className="
            grid grid-cols-1 gap-10
            sm:grid-cols-2
            lg:grid-cols-4
          "
        >
          {/* Brand */}
          <div>
            <a
              href="#home"
              aria-label="AK Fitness home"
              className="inline-block"
            >
              <Logo size="lg" />
            </a>

            <p className="max-w-xs text-sm leading-relaxed text-muted">
              Build strength, develop discipline, and become the strongest
              version of yourself with AK Fitness.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="mb-5 text-base text-heading">{t("footer.quickLinks")}</h3>

            <div className="flex flex-col gap-1">
              {quickLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="
                    flex min-h-11 items-center gap-2
                    text-sm text-muted
                    transition-colors hover:text-heading
                  "
                >
                  <ArrowUpRight
                    size={14}
                    className="text-accent"
                    aria-hidden="true"
                  />

                  {t(`nav.${link.label}`)}
                </a>
              ))}
            </div>
          </div>

          {/* Programs */}
          <div>
            <h3 className="mb-5 text-base text-heading">{t("nav.Programs")}</h3>

            <div className="flex flex-col gap-1">
              {programs.map((program) => (
                <a
                  key={t(program)}
                  href="#programs"
                  className="
                    flex min-h-11 items-center
                    text-sm text-muted
                    hover:text-heading
                  "
                >
                  {t(program)}
                </a>
              ))}
            </div>
          </div>

          {/* Membership enquiry */}
          <div>
            <h3 className="mb-5 text-base text-heading">{t("footer.getStarted")}</h3>

            <div className="flex items-start gap-3">
              <Dumbbell
                size={20}
                className="mt-1 shrink-0 text-accent"
                aria-hidden="true"
              />

              <p className="text-sm leading-relaxed text-muted">
                {t("footer.membershipDescription")}
              </p>
            </div>

            <a
              href="#membership"
              className="
                mt-5 inline-flex min-h-11
                items-center gap-2
                font-display text-sm font-bold
                uppercase text-heading
                hover:underline
              "
            >
              {t("footer.exploreMembership")}
              <ArrowUpRight
                size={18}
                className="text-accent"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* Footer bottom */}
        <div
          className="
            mt-10 flex flex-col gap-4
            border-t border-border pt-6
            text-center
            sm:flex-row sm:items-center
            sm:justify-between sm:text-left
          "
        >
          <p className="text-xs text-muted">
            {t("footer.copyright", {
  year: currentYear,
})}
          </p>

          <p className="font-display text-xs font-bold uppercase tracking-widest text-heading">
            {t("footer.tagline")}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
