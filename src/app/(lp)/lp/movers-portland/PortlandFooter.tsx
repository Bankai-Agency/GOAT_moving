import Image from "next/image";
import Link from "next/link";
import { BankaiLink } from "@/components/BankaiLink";
import { siteContent } from "@/lib/content";
import { formatPhone, phoneHref } from "@/lib/content/phone";
import { nb } from "./nb";

/* The site footer as the ad landing shows it: the same columns and facts
   as ContactFooter, without the contact form on top (a second form, and
   its copy uses phrases the ads avoid) and without the navigation column
   (an ad landing has nowhere else to send the visitor). */

const LABEL =
  "font-mono font-bold text-base leading-[1.2] tracking-[-0.64px] uppercase text-white/40";
const BIG_LINK =
  "hover-underline w-fit font-sans font-semibold text-xl lg:text-2xl leading-[1.2] tracking-[-0.6px] lg:tracking-[-0.72px] text-white hover:text-[#FFE533] transition-colors duration-200";
const SMALL = "font-sans font-normal text-lg leading-[1.4] tracking-[-0.36px] text-white/60";

export function PortlandFooter() {
  return (
    <footer
      id="site-footer"
      className="pdx-footer bg-[#141414] px-4 pt-12 lg:pt-20 pb-[76px] lg:pb-10"
    >
      <div className="max-w-[1408px] mx-auto flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-5">
          <div className="lg:flex-1 flex flex-col gap-8 lg:justify-between">
            <Image
              src="/icons/logo-white.svg"
              alt="GOAT Movers"
              width={148}
              height={70}
              className="w-[124px] lg:w-[148px] h-auto"
            />
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <span className={LABEL}>About</span>
                <p className="font-sans font-normal text-base lg:text-lg leading-[1.5] lg:leading-[1.4] tracking-[-0.48px] lg:tracking-[-0.36px] text-white max-w-[537px]">
                  {nb(siteContent.footer.about)}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:flex-1 flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <span className={LABEL}>Phone</span>
              <a href={phoneHref(siteContent.phone)} className={BIG_LINK}>
                {formatPhone(siteContent.phone, "dashed")}
              </a>
            </div>

            <div className="flex flex-col gap-3">
              <span className={LABEL}>Address</span>
              <div className="font-sans font-semibold text-xl lg:text-2xl leading-[1.2] tracking-[-0.6px] lg:tracking-[-0.72px] text-white flex flex-col gap-1">
                {siteContent.addresses.map((a) => (
                  <a
                    key={a.label}
                    href={a.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover-underline w-fit hover:text-[#FFE533] transition-colors duration-200"
                  >
                    {a.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className={LABEL}>Email</span>
              <a
                href={`mailto:${siteContent.email}`}
                className={`${BIG_LINK} break-all lg:break-normal`}
              >
                {siteContent.email}
              </a>
            </div>

            <div className="flex flex-col gap-3">
              <span className={LABEL}>License Information</span>
              <div className="font-sans font-medium text-lg lg:text-xl leading-[1.5] tracking-[-0.4px] text-white/70 flex flex-col gap-0.5">
                <span>USDOT #{siteContent.usdot}</span>
                <span>MC #{siteContent.mc}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className={LABEL}>Social Media</span>
              <div className="flex gap-3">
                <a
                  href={siteContent.social.yelp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-icon social-icon--yelp"
                >
                  <Image src="/icons/yelp-footer.svg" alt="Yelp" width={23} height={29} />
                </a>
                <a
                  href={siteContent.social.google}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-icon social-icon--google"
                >
                  <Image src="/icons/google-footer.svg" alt="Google" width={27} height={28} />
                </a>
                <a
                  href={siteContent.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-icon social-icon--instagram"
                >
                  <Image src="/icons/instagram.svg" alt="Instagram" width={27} height={27} />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="h-px bg-white/[0.06]" />

        <div className="flex flex-col lg:flex-row lg:items-center gap-5">
          <p className={`${SMALL} lg:w-[638px]`}>{nb(siteContent.footer.copyright)}</p>
          <Link
            href="/privacy"
            target="_blank"
            rel="noopener"
            className={`w-fit ${SMALL} hover:text-[#FFE533] hover:underline transition-colors duration-200`}
          >
            Privacy policy
          </Link>
          {/* Wraps under 1024px: on one line the credit is wider than a 360px phone. */}
          <div className="flex flex-wrap lg:flex-nowrap gap-x-3 gap-y-1.5 items-center lg:justify-end lg:flex-1 lg:whitespace-nowrap">
            <span className={SMALL}>Design &amp; development by</span>
            <BankaiLink />
          </div>
        </div>
      </div>
    </footer>
  );
}
