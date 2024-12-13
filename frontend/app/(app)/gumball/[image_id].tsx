// dependencies
import { useState, useEffect, useRef } from 'react';
import { View, ImageSourcePropType, Text, Dimensions, Image} from 'react-native';
import { styles } from "./styles";
import { useLocalSearchParams, router } from "expo-router";
import { useSelector } from "react-redux";
import { selectColors } from '@/features/authentication/colorSlice';
import { selectAuth } from "@/features/authentication/authSlice";
import axios from "axios";
import { Canvas} from "@shopify/react-native-skia";
import { Bodies, Body, Composite, Engine } from "matter-js";

//components
import Header from "@/components/Header/Header";
import SubHeader from '@/components/SubHeader/SubHeader';
import { Gumball } from '@/components/Gumball/Gumball';
import { Wall } from '@/components/Wall/Wall';

export default function GumballScreen() {
  /* 
  NOTES:
  * Currently hardcoded gumballs to be the size of the corresponding color distances
  stored in the redux container
  * When the endpoint is created where it returns the data for the gumballs, replace
  that data with where the colorDistances is being used, as that effects the size and
  change where colors is to change the corersponding color of that gumball.
  */

  const { image_id } = useLocalSearchParams();
  const { colors, colorDistances } = useSelector(selectColors);

  // REMOVE THIS BLOCK when logic for gumball image retrieval is integrated
  //// START OF BLOCK 
  const imageSource: ImageSourcePropType = require('@/assets/images/testImage.png');
  //// END OF BLOCK

  const [, setTick] = useState([]);

  // initialize to '' when endpoint created
  const [image, setImage] = useState(imageSource);
  const [topEmotion, setTopEmotion] = useState('Interested');
  const [topPercentage, setTopPercentage] = useState('0.8');

  // GUMBALLS
  const engine = useRef( Engine.create({ positionIterations: 6, gravity: { scale: 0.002 }})).current;
  const [gumballs, setGumballs] = useState([]);
  const [walls, setWalls] = useState([]);
  
  const createGumballs = (): any => {
      let gumballs: any = [];
      let GUMBALL_COUNT = 8;
      for (let i = 0; i < GUMBALL_COUNT; i++) {
          gumballs.push(
          Bodies.circle(10, 10, 30 + (30 * colorDistances[i]), {
              isStatic: false,
              restitution: 0.6,
          })
          );
      }
      return gumballs;
  }

  const createWalls = (): any => {
      const totalWidth = Dimensions.get('window').width;
      const totalHeight = (Dimensions.get('window').height);
    
      const leftWall = createWall(-100, 0, 100, totalHeight);
      const rightWall = createWall(totalWidth, 0, 100, totalHeight);
      const bottomWall = createWall(0, Dimensions.get('window').height * 2 / 5, totalWidth, 100);
    
      return [leftWall, rightWall, bottomWall];
  }
    
  function createWall(
  x: number,
  y: number,
  width: number,
  height: number,
  id?: number
  ): Body {
  return Bodies.rectangle(x + width / 2, y + height / 2, width, height, {
      isStatic: true,
      ...(!!id ? { id } : {}),
  });
  }

  useEffect(() => {
    const walls = createWalls();
    const gumballs = createGumballs();

    setWalls(walls);
    setGumballs(gumballs);

    Composite.add(engine.world, [...walls, ...gumballs]);

    const updatePhysics = () => {
      Engine.update(engine, (1000 / 60));
      requestAnimationFrame(updatePhysics);
    };
    updatePhysics();

    // refresh UI, need this for engine to work
    setInterval(() => {
      setTick([]);
    }, (1000 / 45));
  }, []);

  // Uncomment block when endpoint created for gumball image retrieval
  // Remove block above after you are done
  /*
  const { token } = useSelector(selectAuth);
  useEffect(()=> {
      const getImage = async () => {
          try {
              const data = {
                  'image_id': image_id
              }
              const res = await axios.post(`http://127.0.0.1/instagram_scroll/PATH_HERE/`, data, { headers: { 'Authorization': `Token ${token}` }});
              setImage(res.data.image);
              setTopEmotion(res.data.topEmotion);
              setTopPercentage(res.data.topPercentage);
          } catch (e) {
              console.error(e);
          }     
      }
      getImage();  
  }, []);
  */

  const navigateBack = () => {
      router.back();
  }

  return (
      <>  
          <View style={styles.mainContainer}>
            <Header />
            <View style={styles.subHeaderContainer}>
                <SubHeader title={"Gumball"} onPress={navigateBack}/>
            </View>
            <View style={styles.container}>
                <View style={styles.imageContainer}>
                    <Image source={image} style={styles.image}/>
                    <Text style={styles.imageData}>{topEmotion}: {topPercentage}</Text>
                </View>
            </View>
          </View>            
          <View style={styles.gumballContainer}>
            <Canvas style={styles.canvas}>
                {/* Walls */}
                {walls.map((body: any) => (
                    <Wall
                        key={`${body.id}`}
                        x={body.bounds.min.x}
                        y={body.bounds.min.y}
                        width={Math.floor(body.bounds.max.x - body.bounds.min.x)}
                        height={Math.floor(body.bounds.max.y - body.bounds.min.y)}
                    />
                ))}

                {/* Bubbles */}
                {gumballs.map((body: any, index) => (
                <Gumball
                    cx={parseFloat(body.position.x.toFixed(2))}
                    cy={parseFloat(body.position.y.toFixed(2))}
                    radius={body.circleRadius}
                    color={colors[index]}
                />
                ))}
            </Canvas>
          </View>
      </>
  );
}