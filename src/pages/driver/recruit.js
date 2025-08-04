import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View,TouchableOpacity } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import util from '../../common/utils'
import { CommonActions } from '@react-navigation/native';
import myStorage from '../../common/myStorage'

export default class recruit extends Component {
    constructor(props) {
        super(props);
        this.state = {};
    }

    toRegister(){
        // this.props.navigation.push('registerType')

        this.props.navigation.push('register',{
            title:'注册司机',
            type:1
        })
    }

    async pop(){
        await myStorage.removeStorage('userData')
        const resetAction = CommonActions.reset({
            index: 1,
            routes: [
                { name: 'login' }
            ],
        })
        this.props.navigation.dispatch(resetAction)
    }

    render(){
        return(
            <View style={{flex:1,backgroundColor:"#FFFFFF"}}>
                <Header pop={()=>this.pop()} navigation={this.props.navigation} initObj={{title:'司机招募'}}/>
                <ScrollView style={{padding:15,flex:1}} showsVerticalScrollIndicator={false}>
                    <Image
                        source={require('../../static/driver.jpeg')}
                        style={{width:'100%',height:(util.size.width - 30)/484*300,marginBottom:20}}
                    />
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>招募要求: </Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>1、年龄不超过60周岁，身体健康;</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>2、有较好的语言表达能力和沟通、协调能力；</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>3、取得巡游出租车资格证并注册和办理服务监督卡，熟悉导航操作，熟练驾驶机动车，对自己的驾驶技术自信；</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>4、无交通肇事犯罪、危险驾驶犯罪记录，无吸毒记录，无饮酒后驾驶记录，无精神病史;</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>5、最近连续3个记分周期内没有记满12分记录;</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>6、遵守国家法律和职业道德，为人诚实，品德优良，工作认真细心，责任心强，吃苦耐劳，乐于服务；</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>7、能把乘客顺利、安全送到指定目的地，高效完成每一张订单；</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>8、服从调度员的调度，认真完成下发的订单行程；</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>9、全面贯彻、认真执行公司的各项管理制度；</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>10、遵守道路交通法规，不强抢强超、不随意变道、不随意掉头、不压双黄线；</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>11、负责保持车辆清洁（包括车内、车外的清洁）；</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>12、各客运站场严格遵守站场规定；</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>13、完成公司领导临时交派的任务。</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>详询电话：3201605</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>地址：陕西省安康市安康大道高客站办公楼406办公室</Text>
                    <Text style={{fontSize:14,color:"#333333",lineHeight:24}}>安康市金康出租汽车客运有限公司</Text>
                    <View style={{height:100}}/>
                </ScrollView>
                <View style={{paddingHorizontal:15,paddingBottom:30}}>
                    <TouchableOpacity onPress={()=>this.toRegister()} style={styles.register_btn}>
                        <Text style={{fontSize:15,color:"#000000"}}>立即注册</Text>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
}
const styles = StyleSheet.create({
    register_btn:{
        height:45,
        backgroundColor:"#F1B603",
        borderRadius:5,
        alignItems:'center',
        justifyContent:'center'
    }
})