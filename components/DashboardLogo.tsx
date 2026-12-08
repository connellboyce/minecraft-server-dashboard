import { getImageProps } from "next/image";
import logo from "@/public/server_dashboard.png";
import logoMobile from "@/public/server_dashboard_mobile.png";

// "Server Dashboard" logo: the wide one-line version from `sm` up, the stacked version on phones.
// <picture> means each device downloads only the image it shows.
function DashboardLogo() {
    const common = { alt: "Server Dashboard", sizes: "(min-width: 640px) 66vw, 100vw" };
    const { props: { srcSet: desktopSrcSet } } = getImageProps({ ...common, src: logo });
    const { props: { srcSet: mobileSrcSet, ...imgProps } } = getImageProps({ ...common, src: logoMobile });

    return (
        <picture>
            <source media="(min-width: 640px)" srcSet={desktopSrcSet} />
            <img {...imgProps} alt={common.alt} srcSet={mobileSrcSet} className="w-full h-auto" />
        </picture>
    );
}

export default DashboardLogo;
