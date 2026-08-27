import type {Metadata} from "next";
import "./globals.css";
import {LabProvider} from "@/store/LabStore";

export const metadata:Metadata={title:"Virtual Infrastructure Lab",description:"Stateful enterprise infrastructure simulator"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><LabProvider>{children}</LabProvider></body></html>}
