import React, { Component } from 'react';

import { View, PanResponder, Animated } from 'react-native';

import PropTypes from 'prop-types';

export default class Slider extends Component {
    constructor(props) {
        super(props);
        this.canReachEnd = true;
        this.totalWidth = 0;
        this.state = {
            offsetX: new Animated.Value(0),
            squareWidth: 0,
            activeW:0
        };
        this._panResponder = PanResponder.create({
            onStartShouldSetPanResponder: (evt, gestureState) => {
                return true;
            },
            onStartShouldSetPanResponderCapture: (evt, gestureState) => true,
            onMoveShouldSetPanResponder: (evt, gestureState) => {
                return !this.canReachEnd;
            },
            onMoveShouldSetPanResponderCapture: (evt, gestureState) => {
                return true;
            },
            onPanResponderGrant: (evt, gestureState) => {
                this.canReachEnd = true;
            },
            onPanResponderMove: (evt, gestureState) => {
                if (!this.props.disableSliding) {
                    const margin = this.totalWidth - this.state.squareWidth;
                    if (gestureState.dx > 0 && gestureState.dx <= margin) {
                        this.state.offsetX.setValue(gestureState.dx)
                        this.setState({activeW:gestureState.dx})
                    } else if (gestureState.dx > margin) {
                        this.onEndReached();
                        return;
                    }
                }
            },
            onPanResponderTerminationRequest: (evt, gestureState) => true,
            onPanResponderRelease: (evt, gestureState) => {
                if(this.canReachEnd){
                    this.resetBar();
                }
                this.canReachEnd = true;
               
            },
            onShouldBlockNativeResponder: (evt, gestureState) => true,
        });
    }

    onEndReached = () => {
        this.canReachEnd && this.props.onEndReached();
        this.canReachEnd = false;
    };

    resetBar() {
        Animated.timing(this.state.offsetX, { toValue: 0, useNativeDriver: true }).start();
        this.setState({activeW:0})
    }

    render() {
        return (
            <View
                onLayout={event => {
                    this.totalWidth = event.nativeEvent.layout.width;
                }}
                style={[this.props.containerStyle, { alignItems: 'flex-start' }]}
            >
                <View style={{position:'absolute',top:0,bottom:0,left:0,width:this.state.activeW,zIndex:-2,backgroundColor:"#FC7E41"}}/>
                <View
                    style={[
                        { alignSelf: 'center', position: 'absolute', zIndex: -3},
                        this.props.childrenContainer,
                    ]}
                >
                    
                </View>
                <View style={{position:'absolute',bottom:0,left:0,right:0,top:0,alignItems:'center',justifyContent:'center',zIndex:-1}}>
                    {this.props.children}
                </View>
                <Animated.View
                    onLayout={event => {
                        this.setState({ squareWidth: event.nativeEvent.layout.width });
                    }}
                    style={{ transform: [{ translateX: this.state.offsetX }] }}
                    {...this._panResponder.panHandlers}
                >
                    {this.props.sliderElement}
                </Animated.View>
            </View>
        );
    }
}

Slider.propTypes = {
    childrenContainer: PropTypes.object,
    containerStyle: PropTypes.object,
    sliderElement: PropTypes.element,
    onEndReached: PropTypes.func,
    disableSliding: PropTypes.bool,
};

Slider.defaultProps = {
    childrenContainer: {},
    containerStyle: {},
    sliderElement: <View style={{ width: 50, height: 50, backgroundColor: 'green' }} />,
    onEndReached: () => { },
    disableSliding: false
};