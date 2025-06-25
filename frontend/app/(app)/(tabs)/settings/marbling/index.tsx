// dependencies
import {
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Image,
  ImageSourcePropType,
} from "react-native";
import React from "react";
import { useState } from "react";
import { styles } from "./styles";

// components
import Marble from "@/components/Marble/Marble";

export default function MarblingScreen() {
  // REMOVE THIS BLOCK when logic for Marbles images are integrated
  //// START OF BLOCK
  const imageSource: ImageSourcePropType = require("@/assets/images/test.png");
  // temporary fake data
  let marble = {
    image: imageSource,
    date: "Jun 15, 2024",
    task_id: 0,
  };
  //// END OF BLOCK

  const [currImage, setCurrImage] = useState(imageSource);
  const [imageModal, setImageModal] = useState(false);
  // initialize list to [] when endpoint created
  const [history, setHistory] = React.useState<object[]>([
    marble,
    marble,
    marble,
    marble,
  ]);

  // Uncomment block when endpoint created for marble session retrieval
  // Remove block above after you are done
  /*
    const { token } = useSelector(selectAuth);
    useEffect(()=> {
        const getMarbles = async () => {
            try {
                const res = await axios.get(`http://127.0.0.1/instagram_scroll/PATH_HERE/`, { headers: { 'Authorization': `Token ${token}` }});
                setHistory(res.data);
            } catch (e) {
                console.error(e);
            }     
        }        
    }, []);
    */

  const handlePress = (image: ImageSourcePropType) => {
    setCurrImage(image);
    setImageModal(!imageModal);
  };

  const handleFocus = () => {
    setImageModal(!imageModal);
  };

  return (
    <View>
      <SafeAreaView>
        <ScrollView>
          <View style={styles.scrollview}>
            {history.length > 0 ? (
              history.map((item: any, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handlePress(item.image)}
                >
                  <Marble image={item.image} date={item.date} />
                </TouchableOpacity>
              ))
            ) : (
              <></>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
      {imageModal ? (
        <>
          <TouchableOpacity onPress={handleFocus} style={styles.focus} />
          <Image source={currImage} style={styles.modalView} />
        </>
      ) : (
        <></>
      )}
    </View>
  );
}
