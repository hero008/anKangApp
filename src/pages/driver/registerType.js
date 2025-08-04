import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View,TouchableOpacity } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import util from '../../common/utils'
export default class registerType extends Component {
    constructor(props) {
        super(props);
        this.state = {};
    }

    toRegister(type){
        this.props.navigation.push('register',{
            title:type==1?'出租车带车加入':'无车加入出租车',
            type
        })
    }

    render() {
        return (
            <View style={{ flex: 1, backgroundColor: "#F7F7F7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '立即注册' }} />
                <View style={{padding:15}}>
                    <Image
                        source={require('../../static/driver.jpeg')}
                        style={{ width: '100%', height: (util.size.width - 30) / 484 * 300, marginBottom: 20 }}
                    />
                    <TouchableOpacity onPress={()=>this.toRegister(1)} style={styles.type_item}>
                        <View style={styles.icon_view}>
                            <Image
                                source={require('../../static/car_demo.png')}
                                style={{width:80,height:0.67*80}}
                            />
                        </View>
                        <View style={{flex:1,height:67,justifyContent:'center'}}>
                            <Text style={{fontSize:15,color:"#333333",marginBottom:5}}>出租车带车加入</Text>
                            {/* <Text style={{fontSize:13,color:"#999999"}}>广告语广告语广告语广告语广告语</Text> */}
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={()=>this.toRegister(2)} style={styles.type_item}>
                        <View style={styles.icon_view}>
                            <Image
                                source={require('../../static/driver_avatar.png')}
                                style={{width:60,height:60}}
                            />
                        </View>
                        <View style={{flex:1,height:67,justifyContent:'center'}}>
                            <Text style={{fontSize:15,color:"#333333",marginBottom:5}}>无车加入出租车</Text>
                            {/* <Text style={{fontSize:13,color:"#999999"}}>广告语广告语广告语广告语广告语</Text> */}
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
}
const styles = StyleSheet.create({
    type_item:{
        flexDirection:'row',
        backgroundColor:"#fff",
        marginBottom:10,
        borderRadius:7.5,
        paddingHorizontal:8,
        alignItems:'center',
        height:100
    },
    icon_view:{
        width:80,
        height:80,
        alignItems:'center',
        justifyContent:'center'
    }
})