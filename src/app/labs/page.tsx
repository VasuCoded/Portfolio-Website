"use client";

import "./labs.css";
import Reveal from "@/components/Reveal";
import Footer from "@/components/Footer";
import ChannelHeader from "@/components/ChannelHeader";
import LabDesk from "@/components/labs/LabDesk";

export default function Labs() {
  return (
    <>
      <ChannelHeader name="labs" topic="everything I keep running, read live off the machines" />
      <div className="content-inner">
        <Reveal>
          <p className="lab-intro">
            My desk, if every screen watched one thing I keep running: two free Oracle VMs, a friend&apos;s Minecraft
            box, and the bots that live between them. One VM does nothing but watch the rest, and every screen here
            reads its notebook live. Hover a trace to read the last 24 hours.
          </p>
        </Reveal>
        <LabDesk />
        <Footer />
      </div>
    </>
  );
}
