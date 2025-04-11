// dependencies
import { SafeAreaView, ScrollView, Text } from "react-native";
import { styles } from "./styles";

// components
import Header from "@/components/Header/Header";
import ReadMore from "react-native-read-more-text";

// TODO: split the ReadMore off into a DescriptionCard component that allows for prettier text input
export default function InfoScreen() {
  return (
    <>
      <Header />
      <SafeAreaView style={styles.container}>
        <Text style={styles.header}>Image and Affect Tool</Text>
        <ScrollView style={styles.headerContainer}>
          <Text style={styles.text}>
            <p>
              <em>Image and Affect</em> is an educational tool designed to
              expand your emotional experience online. Upload scrolling
              sessions, archive affective content, and visualize data by mixing
              and matching eight modular “Affects Tags” that colour how you
              feel. This intuitive interface is suitable for individual
              reflection or group projects.
            </p>
          </Text>
          <ReadMore numberOfLines={2}>
            <Text style={styles.text}>
              <h1 id="why">Why</h1>
              <p>
                To counter the hegemony of social media sentiment analysis, our
                Image and Affect tool begins by intervening in the instruments
                through which we theorize affect online. Software enables affect
                theory to act as a digital method, reconceptualizing our tool
                alongside its users as co-constituitive of the affects it
                measures. Although we depart from the taxonomies of affect that
                inspire our work, the tool preserves the sliding scale of
                circumpolar intensity this research invests in all affective
                categories. Rather than a neutral medium for users to record a
                set of pre-given affects they associate with content encountered
                online, the tool enables users to assemble complementary and
                contradictory combinations of affects from eight general
                categories along a spectrum of intensity. After reviewing
                existing models of affective relationships, we opted to depart
                from the norm of an outward-facing, multi-polar model with its
                assumption of initial neutrality and the oppositions built in
                between specific affects, such as anger or happiness. Instead,
                our tool allows a modular, drag-and-drop approach to
                qualitatively distinct affects, utilizing a customizable colour
                gradient to more easily merge different affects. Alongside a
                battery of data visualization outputs, the tool provides a
                flexible archive of affective encounters, parasitizing the
                apparatus of social media feeds while disassembling the narrow
                affect theories they materialize.
              </p>
            </Text>
          </ReadMore>
          <ReadMore numberOfLines={2}>
            <Text style={styles.text}>
              <h1 id="who">Who</h1>
              <p>
                DATA/FFCT is Anthony Burton, Matt Canute, Craig Fahner, Ganaele
                Langlois, Mel Racho and Rory Sharp.
              </p>
              <p>
                Thank you to the Image-Affect software development team: Matt
                Canute, Mel Racho, Shane Eastwood, Craig Fahner, Nora Liu,
                Chancellor Richey, Anthony Burton, and Eli Zibin.
              </p>
              <p>
                This project is part of the Data Fluencies Project (2022-2025)
                funded by the Mellon Foundation and hosted at the Digital
                Democracies Institute at Simon Fraser University.
              </p>
            </Text>
          </ReadMore>

          <ReadMore numberOfLines={2}>
            <Text style={styles.text}>
              <h1 id="data-collection-policy">Data collection policy</h1>
              <p>
                We are committed to maintaining the accuracy, confidentiality,
                and security of your personally identifiable information
                (“Personal Information”). Where applicable and permissible, we
                adhere to the principles laid out by United Nations Sustainable
                Development Group (UNSDG) outlined in detail{" "}
                <a href="https://unsdg.un.org/resources/data-privacy-ethics-and-protection-guidance-note-big-data-achievement-2030-agenda">
                  here
                </a>
                . They include:
              </p>{" "}
              <ol className="incremental" type="1">
                {" "}
                <li>LAWFUL, LEGITIMATE AND FAIR USE</li>{" "}
                <li>
                  PURPOSE SPECIFICATION, USE LIMITATION AND PURPOSE
                  COMPATIBILITY
                </li>{" "}
                <li>
                  RISK MITIGATION AND RISKS, HARMS AND BENEFITS ASSESSMENT
                </li>{" "}
                <li>
                  SENSITIVE DATA AND SENSITIVE CONTEXTS
                  <br />{" "}
                </li>{" "}
                <li>DATA SECURITY</li>{" "}
                <li>DATA RETENTION AND DATA MINIMIZATION</li>{" "}
                <li>DATA QUALITY</li>{" "}
                <li>OPEN DATA, TRANSPARENCY AND ACCOUNTABILITY</li>{" "}
                <li>DUE DILIGENCE FOR THIRD PARTY COLLABORATORS</li>{" "}
              </ol>{" "}
              <p>
                Further, our privacy and data collection policies are based upon
                the values set by the Canadian Standards Association’s Model
                Code for the Protection of Personal Information and Canada’s
                Personal Information Protection and Electronic Documents Act.
              </p>{" "}
              <h1 id="collecting-and-using-your-personal-data">
                Collecting and Using Your Personal Data
              </h1>{" "}
              <h2 id="types-of-personal-data-collected">
                Types of Personal Data Collected
              </h2>{" "}
              <p>
                While using this site (“Affective Landscapes”), we may ask you
                (“the user or individual using this site”) to provide us with
                certain personally identifiable information that can be used to
                contact or identify you. Personally identifiable information may
                include, but is not limited to:
              </p>{" "}
              <ul className="incremental">
                {" "}
                <li>
                  <p>Login alias or name provided</p>{" "}
                  <p>
                    By using this site, you will be asked to provide a name and
                    password
                  </p>
                </li>{" "}
                <li>
                  <p>Social media handle or alias</p>{" "}
                  <p>
                    By uploading your video for analysis, your social media
                    handle or alias could be visible
                  </p>
                </li>{" "}
                <li>
                  <p>Usage data</p>{" "}
                  <p>
                    Usage Data (“data collected automatically, either generated
                    by the use of this site”) is collected automatically when
                    using this site.
                  </p>
                </li>{" "}
              </ul>{" "}
              <p>
                Usage Data may include information such as your device’s
                Internet Protocol address (e.g. IP address), browser type,
                browser version, information about your social media usage via
                screen capture, the time and date of your visit, time spent on
                your social media feed, unique device identifiers and other
                diagnostic data.
              </p>{" "}
              <h2 id="consent">Consent</h2>{" "}
              <p>
                By using this site, you consent to the use of your personal data
                outlined below. Your consent may be revoked at any time by
                contacting us.
              </p>{" "}
              <h2 id="use-of-your-personal-data">Use of Your Personal Data</h2>{" "}
              <p>
                Personal information may only be used for data analysis within
                an scholarly context. We will retain your data for as long as it
                is necessary to complete our study. Your personal data could be
                used to generate abstracted, visual, or creative work. You will
                have to ability to request documentation of the work produced.
              </p>{" "}
              <p>
                We will never share or distribute this data to a third party.
                Upon request, we will give you access to all your data
                collected; you have the right to update, amend and delete your
                data upon request. However, in certain circumstances permitted
                by law, we will not disclose certain information to you. For
                example, we may not disclose information relating to you if
                other individuals are referenced.
              </p>{" "}
              <h2 id="transfer-and-security-of-your-personal-data">
                Transfer and Security of Your Personal Data
              </h2>{" "}
              <p>
                Your personal data is processed and stored online and
                electronically within our institutional offices and servers and
                any places that we do our work. This means that your data and
                information could be transmitted to computers and servers
                outside of your province, states, country or other governmental
                jurisdiction. Please be aware that data protection laws could
                vary from jurisdiction.
              </p>{" "}
              <p>
                By consenting to the use of this site, you consent to the
                transfer of your data to and from computers or servers outside
                of our institutional control. We, however, commit to all the
                steps necessary to the ethical use and transfer of any data
                collected. The security of your personal data is important to us
                and we will adhere to the standards outlined by the UNSDG
                guidelines and our home institution.
              </p>
            </Text>
          </ReadMore>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}
